import { motion, useReducedMotion } from 'framer-motion';
import { Eye, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { NarrationState } from '../../hooks/useSpeechNarration';

interface AccessibilityBarProps {
  narration: {
    supported: boolean;
    state: NarrationState;
    error: string | null;
    toggle: () => void;
    stop: () => void;
  };
  highContrast: boolean;
  onToggleContrast: () => void;
}

const BARS = [0, 1, 2, 3];

/** Equalizador: barras com atraso real entre si (o `delay-*` do Tailwind não faz isso). */
function Equalizer({ active }: { active: boolean }) {
  const reduceMotion = useReducedMotion();

  return (
    <span aria-hidden className="flex h-5 items-end gap-0.5">
      {BARS.map((i) => (
        <motion.span
          key={i}
          className="h-full w-1 origin-bottom rounded-full bg-blue-300 hc:bg-yellow-300"
          style={{ scaleY: 0.3 }}
          animate={active && !reduceMotion ? { scaleY: [0.3, 1, 0.4, 0.8, 0.3] } : { scaleY: 0.3 }}
          transition={{ duration: 1, delay: i * 0.15, repeat: active ? Infinity : 0, ease: 'easeInOut' }}
        />
      ))}
    </span>
  );
}

/** Painel de acessibilidade: narração em áudio + alto contraste. */
export function AccessibilityBar({ narration, highContrast, onToggleContrast }: AccessibilityBarProps) {
  const { supported, state, error, toggle, stop } = narration;
  const speaking = state === 'speaking';

  const playLabel = speaking ? 'Pausar' : state === 'paused' ? 'Continuar' : 'Ouvir página';
  const PlayIcon = speaking ? Pause : Play;

  return (
    <section
      aria-label="Recursos de acessibilidade"
      className="rounded-3xl border border-blue-800 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-4 text-white shadow-md hc:border-yellow-400 hc:bg-zinc-900 hc:bg-none hc:text-yellow-300"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/40 text-blue-100 hc:bg-yellow-400 hc:text-black">
            <Volume2 size={22} aria-hidden />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-wide">Recursos de Acessibilidade</h2>
            <p className="text-xs text-blue-200 hc:text-yellow-200">Ouça o conteúdo narrado ou ative o alto contraste</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            onClick={toggle}
            disabled={!supported}
            whileTap={{ scale: 0.95 }}
            className="focus-ring-dark flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 hc:bg-yellow-400 hc:text-black hc:hover:bg-yellow-300"
          >
            <PlayIcon size={16} aria-hidden />
            <span>{playLabel}</span>
          </motion.button>

          {state !== 'idle' && (
            <motion.button
              type="button"
              onClick={stop}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.95 }}
              className="focus-ring-dark flex min-h-11 items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-500"
              aria-label="Parar narração"
            >
              <VolumeX size={16} aria-hidden />
              <span>Parar</span>
            </motion.button>
          )}

          <motion.button
            type="button"
            onClick={onToggleContrast}
            aria-pressed={highContrast}
            whileTap={{ scale: 0.95 }}
            className={`focus-ring-dark flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-bold transition-colors ${
              highContrast
                ? 'border-yellow-400 bg-yellow-300 text-black'
                : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Eye size={16} aria-hidden />
            <span>Alto contraste</span>
          </motion.button>
        </div>
      </div>

      <div role="status" aria-live="polite" className="empty:hidden">
        {(speaking || state === 'paused') && (
          <div className="mt-3 flex items-center gap-3 border-t border-white/10 pt-3 text-xs font-semibold text-blue-100 hc:border-yellow-400/40 hc:text-yellow-200">
            <Equalizer active={speaking} />
            <span>{speaking ? 'Reproduzindo áudio…' : 'Áudio pausado'}</span>
          </div>
        )}
        {!supported && (
          <p className="mt-3 border-t border-white/10 pt-3 text-xs font-semibold text-amber-200 hc:text-yellow-200">
            A narração por voz não está disponível neste navegador.
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs font-bold text-red-200 hc:text-red-300">
          {error}
        </p>
      )}
    </section>
  );
}
