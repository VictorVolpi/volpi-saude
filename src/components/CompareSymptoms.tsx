import { useMemo } from 'react';
import { CircleHelp, Check, Minus } from 'lucide-react';
import { diseasesData } from '../data/diseases';
import { getDiseaseDetail } from '../data/diseaseDetails';

/**
 * Comparativo rápido Dengue × Zika × Chikungunya × Febre Amarela.
 * Tudo é DERIVADO dos textos de sintomas, vetor e vacina já cadastrados (diseaseDetails.ts):
 * nenhum dado clínico novo foi escrito aqui.
 */

interface Column {
  id: string;
  label: string;
  diseaseIds: string[];
}

const COLUMNS: Column[] = [
  { id: 'dengue', label: 'Dengue', diseaseIds: ['dengue'] },
  { id: 'zika', label: 'Zika', diseaseIds: ['zika-virus'] },
  { id: 'chikungunya', label: 'Chikungunya', diseaseIds: ['chikungunya'] },
  { id: 'febre-amarela', label: 'Febre Amarela', diseaseIds: ['febre-amarela-urbana', 'febre-amarela-silvestre'] },
];

type Level = 'yes' | 'maybe' | 'no';
interface Cell {
  level: Level;
  note?: string;
}

const NO: Cell = { level: 'no' };
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const findSymptom = (symptoms: string[], pattern: RegExp) => symptoms.find((s) => pattern.test(s));

/** Presença simples de um sintoma, com um qualificador opcional extraído do próprio texto. */
function presence(pattern: RegExp, qualifier?: RegExp) {
  return (symptoms: string[]): Cell => {
    const text = findSymptom(symptoms, pattern);
    if (!text) return NO;
    // Só olha a oração do sintoma (separada por vírgula) para não pegar o adjetivo de outro sintoma
    const clause = text.split(/,|\(/).find((part) => pattern.test(part)) ?? text;
    const note = qualifier ? clause.match(qualifier)?.[1] : undefined;
    return { level: 'yes', note: note ? capitalize(note) : undefined };
  };
}

function fever(symptoms: string[]): Cell {
  const text = findSymptom(symptoms, /febre/i);
  if (!text) return NO;
  const match = text.match(/febre\s+(alta|baixa(?:\s+ou\s+frequentemente\s+ausente)?)/i);
  const note = match ? capitalize(match[1]) : undefined;
  return { level: /ausente/i.test(text) ? 'maybe' : 'yes', note };
}

interface Row {
  id: string;
  label: string;
  cell: (symptoms: string[]) => Cell;
}

const ROWS: Row[] = [
  { id: 'febre', label: 'Febre', cell: fever },
  { id: 'articular', label: 'Dor articular', cell: presence(/dores? articulares?/i, /(intensas?|leves a moderadas?)/i) },
  { id: 'manchas', label: 'Manchas na pele', cell: presence(/manchas|exantema/i) },
  { id: 'cabeca', label: 'Dor de cabeça', cell: presence(/cabe[çc]a|cefaleia|retro-orbit/i) },
  { id: 'olhos', label: 'Olhos vermelhos', cell: presence(/conjuntivite/i) },
  { id: 'ictericia', label: 'Icterícia', cell: presence(/icter[ií]cia/i) },
];

const LEVEL_LABEL: Record<Level, string> = { yes: 'Citado', maybe: 'Citado com ressalva', no: 'Não citado' };

function CellView({ cell }: { cell: Cell }) {
  return (
    <div className="flex flex-col items-center gap-0.5 text-center">
      {cell.level === 'yes' && <Check size={18} aria-hidden className="text-emerald-600 hc:text-yellow-300" />}
      {cell.level === 'maybe' && <CircleHelp size={18} aria-hidden className="text-amber-600 hc:text-yellow-300" />}
      {cell.level === 'no' && <Minus size={18} aria-hidden className="text-slate-300 hc:text-yellow-200/60" />}
      <span className="sr-only">{LEVEL_LABEL[cell.level]}</span>
      {cell.note && <span className="text-xs font-semibold leading-tight text-dt-muted">{cell.note}</span>}
    </div>
  );
}

interface CompareSymptomsProps {
  /** Doença escolhida na tela Sobre: a coluna correspondente é destacada. */
  selectedDiseaseId: string;
  onOpenDisease: (id: string) => void;
}

export default function CompareSymptoms({ selectedDiseaseId, onOpenDisease }: CompareSymptomsProps) {
  const data = useMemo(
    () =>
      COLUMNS.map((col) => {
        const details = col.diseaseIds.flatMap((id) => getDiseaseDetail(id) ?? []);
        const symptoms = details.flatMap((d) => d.symptoms);
        const vectors = Array.from(
          new Set(col.diseaseIds.map((id) => diseasesData.find((d) => d.id === id)?.vector).filter(Boolean))
        ) as string[];
        return {
          col,
          symptoms,
          vector: vectors.join(' / '),
          vaccine: details.some((d) => d.vaccine.available),
        };
      }),
    []
  );

  const isSelected = (col: Column) => col.diseaseIds.includes(selectedDiseaseId);
  const tint = (col: Column) => (isSelected(col) ? 'bg-blue-500/10 hc:bg-zinc-800' : '');

  return (
    <div className="space-y-3">
      <div className="-mx-1 overflow-x-auto px-1">
        <table className="w-full min-w-[560px] border-separate border-spacing-0 text-sm">
          <caption className="sr-only">
            Comparativo de sintomas, vetor e vacina entre Dengue, Zika, Chikungunya e Febre Amarela
          </caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 w-28 bg-dt-surface p-2 text-left text-xs font-extrabold uppercase tracking-wider text-dt-muted">
                Sinal
              </th>
              {data.map(({ col }) => (
                <th key={col.id} scope="col" className={`p-2 align-bottom ${tint(col)} ${isSelected(col) ? 'rounded-t-2xl' : ''}`}>
                  <button
                    type="button"
                    onClick={() => onOpenDisease(col.diseaseIds[0])}
                    className="focus-ring rounded-lg px-1 text-sm font-black underline-offset-2 hover:underline"
                    aria-label={`Abrir detalhes de ${col.label}`}
                  >
                    {col.label}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.id}>
                <th
                  scope="row"
                  className="sticky left-0 z-10 border-t border-dt-border bg-dt-surface p-2 text-left text-sm font-bold"
                >
                  {row.label}
                </th>
                {data.map(({ col, symptoms }) => (
                  <td key={col.id} className={`border-t border-dt-border p-2 align-middle ${tint(col)}`}>
                    <CellView cell={row.cell(symptoms)} />
                  </td>
                ))}
              </tr>
            ))}

            <tr>
              <th scope="row" className="sticky left-0 z-10 border-t border-dt-border bg-dt-surface p-2 text-left text-sm font-bold">
                Vetor
              </th>
              {data.map(({ col, vector }) => (
                <td key={col.id} className={`border-t border-dt-border p-2 text-center align-middle text-xs font-semibold leading-snug ${tint(col)}`}>
                  {vector}
                </td>
              ))}
            </tr>

            <tr>
              <th scope="row" className="sticky left-0 z-10 border-t border-dt-border bg-dt-surface p-2 text-left text-sm font-bold">
                Vacina
              </th>
              {data.map(({ col, vaccine }) => (
                <td
                  key={col.id}
                  className={`border-t border-dt-border p-2 align-middle ${tint(col)} ${
                    isSelected(col) ? 'rounded-b-2xl' : ''
                  }`}
                >
                  <div className="flex flex-col items-center gap-0.5">
                    {vaccine ? (
                      <Check size={18} aria-hidden className="text-emerald-600 hc:text-yellow-300" />
                    ) : (
                      <Minus size={18} aria-hidden className="text-slate-300 hc:text-yellow-200/60" />
                    )}
                    <span className="sr-only">{vaccine ? 'Há vacina disponível' : 'Sem vacina disponível'}</span>
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-dt-muted">
        <li className="flex items-center gap-1">
          <Check size={14} aria-hidden className="text-emerald-600 hc:text-yellow-300" /> Citado
        </li>
        <li className="flex items-center gap-1">
          <CircleHelp size={14} aria-hidden className="text-amber-600 hc:text-yellow-300" /> Citado com ressalva
        </li>
        <li className="flex items-center gap-1">
          <Minus size={14} aria-hidden className="text-slate-400" /> Não citado
        </li>
      </ul>

      <p className="text-xs leading-relaxed text-dt-muted">
        Com base nos sintomas listados na página de cada doença. “Não citado” quer dizer que o sintoma não consta na
        lista, não que nunca ocorra. A Febre Amarela reúne as formas urbana e silvestre. Só um profissional de saúde pode
        diagnosticar: diante de sinais de alerta, procure a UBS ou a UPA.
      </p>
    </div>
  );
}
