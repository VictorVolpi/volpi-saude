import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Building2,
  Copy,
  ExternalLink,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  PhoneCall,
  RefreshCw,
  Search,
  SearchX,
  ShieldCheck,
  Star,
  Syringe,
} from 'lucide-react';
import Header from '../components/Header';
import ImmunizerCard from '../components/ImmunizerCard';
import { ToastRegion } from '../components/Toast';
import { ContrastToggle } from '../components/detail/ContrastToggle';
import { SectionCard } from '../components/detail/SectionCard';
import { SeverityAlert } from '../components/detail/SeverityAlert';
import {
  FadeInUp,
  RadarPulse,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import { hoverTapProps } from '../components/motionPresets';
import { IMMUNIZERS, VACCINE_GROUPS, isVaccineGroup, vaccineGroupLabel } from '../data/vaccines';
import { useHighContrast } from '../hooks/useHighContrast';
import { useToast } from '../hooks/useToast';
import {
  GeoError,
  findHealthUnits,
  formatUnitForCopy,
  geocodeStreet,
  type HealthUnit,
} from '../lib/geo';

interface VacinasProps {
  onBack: () => void;
  /** Grupo de vacina pré-selecionado (link `?vacina=` ou atalho da tela Sobre). */
  initialGroup?: string | null;
}

type Phase = 'idle' | 'locating' | 'geocoding' | 'searching';
type Outcome =
  | { kind: 'none' }
  | { kind: 'results' }
  | { kind: 'empty'; label: string }
  | { kind: 'error'; message: string };
type LastSearch = { kind: 'street'; query: string } | { kind: 'gps' };

const ALL = 'todos';

const PHASE_LABEL: Record<Exclude<Phase, 'idle'>, string> = {
  locating: 'Obtendo sua localização por GPS…',
  geocoding: 'Localizando o endereço no mapa…',
  searching: 'Procurando unidades de saúde por perto…',
};

const EXAMPLE_ADDRESSES = ['Av. Paulista, São Paulo', 'Rua XV de Novembro, Curitiba', 'Av. Atlântica, Rio de Janeiro'];

function geoErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof GeoError) {
    switch (err.code) {
      case 'rate-limit':
        return 'O serviço de mapas está recebendo muitas consultas. Aguarde alguns segundos e tente de novo.';
      case 'timeout':
        return 'O serviço de mapas demorou demais para responder. Tente novamente.';
      case 'http':
        return 'O serviço de mapas está instável no momento. Tente novamente em instantes.';
      case 'network':
        return 'Falha de conexão. Verifique sua internet e tente novamente.';
      case 'not-found':
        return err.message;
    }
  }
  return fallback;
}

function gpsErrorMessage(err: GeolocationPositionError): string {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return 'Permissão de GPS negada. Digite o nome da rua no campo acima.';
    case err.POSITION_UNAVAILABLE:
      return 'Não foi possível obter sua localização. Digite o nome da rua no campo acima.';
    case err.TIMEOUT:
      return 'A localização demorou demais. Tente novamente ou digite o nome da rua.';
    default:
      return 'Não foi possível usar o GPS. Digite o nome da rua no campo acima.';
  }
}

/** Copia com a Clipboard API e, se indisponível (http, navegadores antigos), com execCommand. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }
}

const mapsUrl = (unit: HealthUnit) => `https://www.google.com/maps/search/?api=1&query=${unit.lat},${unit.lon}`;

interface UnitActionsProps {
  unit: HealthUnit;
  onCopy: (unit: HealthUnit) => void;
  prominent?: boolean;
}

function UnitActions({ unit, onCopy, prominent = false }: UnitActionsProps) {
  return (
    <div className={`flex gap-2 ${prominent ? 'flex-col sm:flex-row' : ''}`}>
      <motion.a
        href={mapsUrl(unit)}
        target="_blank"
        rel="noopener noreferrer"
        {...hoverTapProps}
        className={`focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl font-extrabold transition-colors ${
          prominent
            ? 'flex-1 bg-blue-600 px-4 py-3 text-sm text-white shadow-md shadow-blue-600/25 hover:bg-blue-500 hc:bg-yellow-300 hc:text-black'
            : 'border border-dt-border bg-dt-surface-2 px-3 text-xs text-blue-700 hover:border-blue-300 hc:text-yellow-300'
        }`}
      >
        <Navigation size={16} aria-hidden />
        <span>Como chegar</span>
        <ExternalLink size={12} aria-hidden className="opacity-70" />
      </motion.a>

      <motion.button
        type="button"
        onClick={() => onCopy(unit)}
        {...hoverTapProps}
        aria-label={`Copiar endereço de ${unit.name}`}
        className={`focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-dt-border font-extrabold transition-colors hover:border-slate-400 ${
          prominent ? 'bg-dt-surface px-4 py-3 text-sm' : 'bg-dt-surface-2 px-3 text-xs'
        }`}
      >
        <Copy size={16} aria-hidden />
        <span>Copiar endereço</span>
      </motion.button>
    </div>
  );
}

export default function Vacinas({ onBack, initialGroup = null }: VacinasProps) {
  const reduceMotion = useReducedMotion();
  const { highContrast, toggleHighContrast } = useHighContrast();
  const { toast, show: showToast } = useToast();

  const [group, setGroup] = useState<string>(isVaccineGroup(initialGroup) ? initialGroup : ALL);
  const [streetName, setStreetName] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [outcome, setOutcome] = useState<Outcome>({ kind: 'none' });
  const [searchedLabel, setSearchedLabel] = useState('');
  const [units, setUnits] = useState<HealthUnit[]>([]);

  const abortRef = useRef<AbortController | null>(null);
  const lastSearchRef = useRef<LastSearch | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const loading = phase !== 'idle';

  const groupLabel = group === ALL ? null : (vaccineGroupLabel(group) ?? null);
  const visibleImmunizers = group === ALL ? IMMUNIZERS : IMMUNIZERS.filter((i) => i.groupId === group);

  // Cancela qualquer requisição em andamento ao sair da tela.
  useEffect(() => () => abortRef.current?.abort(), []);

  /** Inicia uma nova busca cancelando a anterior (evita respostas antigas sobrescrevendo as novas). */
  const beginSearch = useCallback((firstPhase: Exclude<Phase, 'idle'>) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase(firstPhase);
    setOutcome({ kind: 'none' });
    setUnits([]);
    return controller;
  }, []);

  const searchNearby = useCallback(
    async (lat: number, lon: number, label: string, controller: AbortController) => {
      setPhase('searching');
      setSearchedLabel(label);

      const found = await findHealthUnits(lat, lon, controller.signal, 5);
      if (controller.signal.aborted) return;

      if (found.length === 0) {
        setOutcome({ kind: 'empty', label });
      } else {
        setUnits(found);
        setOutcome({ kind: 'results' });
      }
    },
    []
  );

  const runStreetSearch = useCallback(
    async (query: string) => {
      lastSearchRef.current = { kind: 'street', query };
      const controller = beginSearch('geocoding');
      try {
        const place = await geocodeStreet(query, controller.signal);
        if (controller.signal.aborted) return;
        await searchNearby(place.lat, place.lon, place.label, controller);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        const notFound = err instanceof GeoError && err.code === 'not-found';
        setOutcome({
          kind: 'error',
          message: notFound
            ? `Não encontramos a rua "${query}". Tente incluir a cidade (ex: "${query}, São Paulo").`
            : geoErrorMessage(err, 'Erro ao buscar o endereço.'),
        });
      } finally {
        if (abortRef.current === controller) setPhase('idle');
      }
    },
    [beginSearch, searchNearby]
  );

  const runGpsSearch = useCallback(() => {
    lastSearchRef.current = { kind: 'gps' };
    if (!navigator.geolocation) {
      setOutcome({ kind: 'error', message: 'Seu navegador não suporta geolocalização por GPS. Digite o nome da rua.' });
      return;
    }

    const controller = beginSearch('locating');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (controller.signal.aborted) return;
        try {
          await searchNearby(
            position.coords.latitude,
            position.coords.longitude,
            'Sua Localização Atual (GPS)',
            controller
          );
        } catch (err) {
          if (controller.signal.aborted) return;
          console.error(err);
          setOutcome({ kind: 'error', message: geoErrorMessage(err, 'Erro ao buscar unidades de saúde.') });
        } finally {
          if (abortRef.current === controller) setPhase('idle');
        }
      },
      (err) => {
        if (controller.signal.aborted) return;
        setOutcome({ kind: 'error', message: gpsErrorMessage(err) });
        setPhase('idle');
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }, [beginSearch, searchNearby]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const query = streetName.trim();
    if (!query || loading) return;
    void runStreetSearch(query);
  };

  const retry = () => {
    const last = lastSearchRef.current;
    if (!last || loading) return;
    if (last.kind === 'gps') runGpsSearch();
    else void runStreetSearch(last.query);
  };

  const handleCopy = async (unit: HealthUnit) => {
    const ok = await copyText(formatUnitForCopy(unit));
    showToast(ok ? 'Endereço copiado!' : 'Não foi possível copiar. Selecione e copie manualmente.', ok ? 'success' : 'error');
  };

  const fillExample = (example: string) => {
    setStreetName(example);
    inputRef.current?.focus();
  };

  const goToSearch = (groupId: string) => {
    setGroup(groupId);
    document
      .getElementById('busca')
      ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const [closest, ...others] = units;

  return (
    <div
      className="detail-theme min-h-screen bg-dt-bg pb-28 text-dt-text transition-colors duration-300"
      data-contrast={highContrast ? 'high' : undefined}
    >
      <Header title="Vacinas e Postos de Imunização" onBack={onBack} />

      {/* Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 px-5 pb-14 pt-8 text-white shadow-xl hc:border-b hc:border-yellow-400 hc:bg-black hc:bg-none">
        <div aria-hidden className="pointer-events-none absolute right-2 top-2 opacity-10">
          <Syringe size={180} strokeWidth={1} />
        </div>

        <FadeInUp distance={14} className="relative z-10 mx-auto max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/20 px-3.5 py-1.5 text-xs font-black uppercase tracking-wider text-blue-100">
            <ShieldCheck size={14} aria-hidden />
            Programa Nacional de Imunização (PNI)
          </span>

          <h2 className="text-2xl font-black tracking-tight sm:text-3xl">Unidades de Saúde Mais Próximas</h2>

          <p className="text-sm font-medium leading-relaxed text-blue-100">
            Escolha a vacina, digite a sua rua (ou use o GPS) e mostraremos as unidades de saúde mapeadas mais perto
            de você.
          </p>

          <ContrastToggle highContrast={highContrast} onToggle={toggleHighContrast} />
        </FadeInUp>
      </div>

      <main className="relative z-20 mx-auto -mt-7 max-w-2xl space-y-6 px-4 sm:px-6">
        {/* Filtro por vacina */}
        <FadeInUp distance={16}>
          <section
            aria-label="Filtrar por vacina"
            className="space-y-3 rounded-3xl border border-dt-border bg-dt-surface p-4 shadow-xl sm:p-5"
          >
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-dt-muted">
              <Syringe size={14} className="text-blue-600 hc:text-yellow-300" aria-hidden />
              Qual vacina você procura?
            </p>

            <div role="group" aria-label="Vacina" className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {[{ id: ALL, label: 'Todos', count: IMMUNIZERS.length }, ...VACCINE_GROUPS.map((g) => ({
                id: g.id,
                label: g.label,
                count: IMMUNIZERS.filter((i) => i.groupId === g.id).length,
              }))].map((option) => {
                const active = group === option.id;
                return (
                  <motion.button
                    key={option.id}
                    type="button"
                    onClick={() => setGroup(option.id)}
                    aria-pressed={active}
                    whileTap={{ scale: 0.95 }}
                    className={`focus-ring relative flex min-h-11 shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-extrabold whitespace-nowrap transition-colors ${
                      active
                        ? 'border-blue-600 text-white hc:border-yellow-400 hc:text-black'
                        : 'border-dt-border bg-dt-surface-2 text-dt-text hover:border-slate-300'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="vaccineFilterPill"
                        className="absolute inset-0 rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/30 hc:bg-yellow-300"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">{option.label}</span>
                    <span
                      className={`relative z-10 rounded-full px-2 py-0.5 text-xs font-bold ${
                        active ? 'bg-white/25 text-white hc:bg-black/15 hc:text-black' : 'bg-dt-surface text-dt-muted'
                      }`}
                    >
                      {option.count}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </section>
        </FadeInUp>

        {/* Busca de unidades */}
        <SectionCard id="busca" title="Encontrar unidade de saúde" icon={MapPin} tone="blue">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-dt-muted">
            <span>Buscando unidade para:</span>
            <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-extrabold text-blue-700 hc:bg-yellow-400 hc:text-black">
              {groupLabel ? `Vacina de ${groupLabel}` : 'Qualquer vacina'}
            </span>
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor="rua" className="sr-only">
                Nome da rua ou localidade
              </label>
              <input
                ref={inputRef}
                id="rua"
                type="text"
                placeholder="Digite a rua e a cidade…"
                value={streetName}
                onChange={(e) => setStreetName(e.target.value)}
                autoComplete="street-address"
                className="w-full rounded-2xl border border-dt-border bg-dt-surface-2 py-3.5 pl-10 pr-4 text-base font-semibold text-dt-text transition-all placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 hc:focus:ring-yellow-300/40"
              />
              <Search className="absolute left-3.5 top-4 h-4 w-4 text-slate-400" aria-hidden />
            </div>

            <motion.button
              type="submit"
              disabled={loading || !streetName.trim()}
              whileTap={{ scale: 0.95 }}
              className="focus-ring flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 hc:bg-yellow-300 hc:text-black"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" aria-hidden />
                  <span>Mapeando…</span>
                </>
              ) : (
                <>
                  <Navigation size={16} aria-hidden />
                  <span>Mapear rua</span>
                </>
              )}
            </motion.button>
          </form>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <motion.button
              type="button"
              onClick={runGpsSearch}
              disabled={loading}
              {...hoverTapProps}
              className="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-extrabold text-blue-700 transition-colors hover:bg-blue-100 disabled:opacity-60 hc:border-yellow-400 hc:bg-zinc-800 hc:text-yellow-300"
            >
              <LocateFixed size={16} aria-hidden />
              <span>Usar minha localização (GPS)</span>
            </motion.button>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-dt-muted">Exemplos:</span>
              {EXAMPLE_ADDRESSES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => fillExample(example)}
                  className="focus-ring min-h-9 rounded-full border border-dt-border bg-dt-surface-2 px-3 py-1.5 text-xs font-semibold text-dt-text transition-colors hover:border-blue-300"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {/* Carregando: radar */}
          <AnimatePresence>
            {loading && (
              <motion.div
                key="radar"
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-col items-center gap-2 py-4">
                  <RadarPulse>
                    <LocateFixed size={22} aria-hidden />
                  </RadarPulse>
                  <p className="text-sm font-bold text-dt-muted">{PHASE_LABEL[phase as Exclude<Phase, 'idle'>]}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Erro */}
          <AnimatePresence>
            {outcome.kind === 'error' && (
              <motion.div
                key="erro"
                role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800 hc:border-yellow-400 hc:bg-zinc-900 hc:text-yellow-300"
              >
                <p className="flex items-start gap-2 text-sm font-semibold">
                  <AlertCircle size={18} aria-hidden className="mt-0.5 shrink-0" />
                  <span>{outcome.message}</span>
                </p>
                {lastSearchRef.current && (
                  <button
                    type="button"
                    onClick={retry}
                    className="focus-ring inline-flex min-h-10 items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-rose-500 hc:bg-yellow-300 hc:text-black"
                  >
                    <RefreshCw size={14} aria-hidden />
                    Tentar novamente
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Vazio */}
          <AnimatePresence>
            {outcome.kind === 'empty' && (
              <motion.div
                key="vazio"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3 rounded-2xl border-2 border-dashed border-dt-border p-6 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 hc:bg-yellow-400 hc:text-black">
                  <SearchX size={24} aria-hidden />
                </div>
                <h3 className="text-base font-extrabold">Nenhuma unidade mapeada perto de “{outcome.label}”</h3>
                <p className="mx-auto max-w-sm text-sm text-dt-muted">
                  O mapa pode não ter essa região cadastrada. Tente outra rua (com a cidade), use o GPS ou ligue
                  gratuitamente para o Disque Saúde 136.
                </p>
                <a
                  href="tel:136"
                  className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-black text-amber-950 transition-colors hover:bg-amber-400"
                >
                  <PhoneCall size={16} aria-hidden />
                  Ligar 136
                </a>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Resultados */}
          {outcome.kind === 'results' && !loading && closest && (
            <div className="space-y-4 border-t border-dt-border pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-dt-muted">
                  Mapeado para: <strong className="text-blue-700 hc:text-yellow-300">{searchedLabel}</strong>
                </span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 hc:border-yellow-400 hc:bg-zinc-800 hc:text-yellow-300">
                  {units.length} {units.length === 1 ? 'unidade encontrada' : 'unidades encontradas'}
                </span>
              </div>

              <SeverityAlert tone="warning" title="Confirme antes de ir">
                Os dados vêm do OpenStreetMap e podem estar incompletos ou desatualizados. Horário e disponibilidade
                {groupLabel ? ` da vacina de ${groupLabel}` : ' das doses'} <strong>não são garantidos</strong>:
                confirme na própria unidade ou pelo <strong>Disque Saúde 136</strong> (gratuito).{' '}
                <a
                  href="tel:136"
                  className="focus-ring inline-flex items-center gap-1 rounded font-extrabold underline underline-offset-2"
                >
                  <PhoneCall size={12} aria-hidden />
                  Ligar 136
                </a>
              </SeverityAlert>

              <StaggerContainer stagger={0.1} className="space-y-4">
                {/* Unidade mais próxima: hierarquia máxima */}
                <StaggerItem className="relative">
                  <motion.div
                    aria-hidden
                    className="absolute -inset-1.5 rounded-[2rem] bg-gradient-to-r from-blue-400/50 via-indigo-400/40 to-sky-400/50 blur-lg"
                    animate={reduceMotion ? { opacity: 0.5 } : { opacity: [0.25, 0.8, 0.25] }}
                    transition={{ duration: 2.4, repeat: reduceMotion ? 0 : Infinity, ease: 'easeInOut' }}
                  />
                  <article
                    aria-label={`Unidade mais próxima: ${closest.name}`}
                    className="relative overflow-hidden rounded-3xl border-2 border-blue-500 bg-dt-surface shadow-xl hc:border-yellow-400"
                  >
                    <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-blue-600 to-indigo-700 px-4 py-3 text-white hc:bg-yellow-300 hc:bg-none hc:text-black">
                      <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider">
                        <Star size={14} className="fill-amber-300 text-amber-300 hc:fill-black hc:text-black" aria-hidden />
                        Unidade mais próxima
                      </span>
                      <span className="text-2xl font-black tabular-nums">
                        {closest.distanceKm}
                        <span className="ml-1 text-sm font-bold opacity-90">km</span>
                      </span>
                    </div>

                    <div className="space-y-4 p-4 sm:p-5">
                      <div className="space-y-1.5">
                        <h3 className="flex items-start gap-2 text-lg font-black leading-tight sm:text-xl">
                          <Building2 size={20} aria-hidden className="mt-0.5 shrink-0 text-blue-600 hc:text-yellow-300" />
                          <span>{closest.name}</span>
                        </h3>
                        <p className="text-sm font-medium text-dt-muted">
                          {closest.address} • {closest.neighborhood}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-dt-surface-2 px-2 py-1 text-xs font-bold">{closest.kind}</span>
                        <span
                          className={`rounded-md border px-2 py-1 text-xs font-bold hc:border-yellow-400 hc:bg-transparent hc:text-yellow-300 ${
                            closest.likelyPublic
                              ? 'border-emerald-200 bg-emerald-500/10 text-emerald-700'
                              : 'border-amber-200 bg-amber-500/10 text-amber-700'
                          }`}
                        >
                          {closest.likelyPublic ? 'Indicada como rede pública' : 'Confirmar se atende pelo SUS'}
                        </span>
                      </div>

                      <UnitActions unit={closest} onCopy={handleCopy} prominent />
                    </div>
                  </article>
                </StaggerItem>

                {others.length > 0 && (
                  <>
                    <StaggerItem>
                      <p className="text-xs font-black uppercase tracking-wider text-dt-muted">Outras unidades por perto</p>
                    </StaggerItem>
                    {others.map((unit) => (
                      <StaggerItem key={unit.id}>
                        <article className="space-y-3 rounded-2xl border border-dt-border bg-dt-surface p-4 shadow-sm">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <h3 className="flex items-start gap-1.5 text-sm font-extrabold">
                                <Building2 size={16} aria-hidden className="mt-0.5 shrink-0 text-blue-600 hc:text-yellow-300" />
                                <span>{unit.name}</span>
                              </h3>
                              <p className="text-xs font-medium text-dt-muted">
                                {unit.address} • {unit.neighborhood}
                              </p>
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                <span className="rounded-md bg-dt-surface-2 px-2 py-0.5 text-xs font-bold">{unit.kind}</span>
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-xs font-bold hc:border-yellow-400 hc:bg-transparent hc:text-yellow-300 ${
                                    unit.likelyPublic
                                      ? 'border-emerald-200 bg-emerald-500/10 text-emerald-700'
                                      : 'border-amber-200 bg-amber-500/10 text-amber-700'
                                  }`}
                                >
                                  {unit.likelyPublic ? 'Indicada como rede pública' : 'Confirmar se atende pelo SUS'}
                                </span>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-1 text-sm font-black text-blue-700 hc:border-yellow-400 hc:bg-zinc-800 hc:text-yellow-300">
                              {unit.distanceKm} km
                            </span>
                          </div>
                          <UnitActions unit={unit} onCopy={handleCopy} />
                        </article>
                      </StaggerItem>
                    ))}
                  </>
                )}
              </StaggerContainer>

              <p className="text-xs font-medium text-dt-muted">
                Dados do mapa © Contribuidores do{' '}
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring rounded underline hover:opacity-80"
                >
                  OpenStreetMap
                </a>
                .
              </p>
            </div>
          )}
        </SectionCard>

        {/* Imunizantes catalogados */}
        <section className="space-y-4" aria-labelledby="imunizantes-heading">
          <FadeInUp className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="imunizantes-heading"
              className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-dt-muted"
            >
              <Syringe size={16} className="text-blue-600 hc:text-yellow-300" aria-hidden />
              <span>Imunizantes catalogados ({visibleImmunizers.length})</span>
            </h2>
            {groupLabel && (
              <button
                type="button"
                onClick={() => setGroup(ALL)}
                className="focus-ring min-h-9 rounded-full border border-dt-border bg-dt-surface px-3 py-1.5 text-xs font-bold text-dt-muted hover:text-dt-text"
              >
                Filtro: {groupLabel} · limpar
              </button>
            )}
          </FadeInUp>

          <SeverityAlert tone="info" title="Antes de se vacinar">
            Indicações, intervalos entre doses e contraindicações são definidos pelo Ministério da Saúde e pela Anvisa e
            avaliados pelo profissional de saúde na triagem. Confirme na UBS ou pelo Disque Saúde 136.
          </SeverityAlert>

          <StaggerContainer inView stagger={0.1} className="relative space-y-5">
            <AnimatePresence mode="popLayout">
              {visibleImmunizers.map((immunizer) => (
                <StaggerItem key={immunizer.id} layout exit="exit">
                  <ImmunizerCard immunizer={immunizer} onFindUnits={goToSearch} />
                </StaggerItem>
              ))}
            </AnimatePresence>
          </StaggerContainer>
        </section>
      </main>

      <ToastRegion toast={toast} />
    </div>
  );
}
