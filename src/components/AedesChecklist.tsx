import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, PartyPopper, RotateCcw } from 'lucide-react';
import { getDiseaseDetail } from '../data/diseaseDetails';

const STORAGE_KEY = 'volpi:aedes-checklist';

// As dicas vêm do guia da Dengue (fonte única); nada é escrito aqui.
const TIPS: string[] = getDiseaseDetail('dengue')?.guide.preventionTips ?? [];

function readChecked(): ReadonlySet<number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < TIPS.length));
    }
  } catch {
    // localStorage indisponível ou conteúdo inválido: começa vazio
  }
  return new Set();
}

function saveChecked(checked: ReadonlySet<number>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...checked]));
  } catch {
    // sem persistência (modo privado): o checklist continua funcionando na sessão
  }
}

/** Checklist de vistoria da casa/quintal contra focos do Aedes aegypti, com progresso visual. */
export default function AedesChecklist() {
  const [checked, setChecked] = useState<ReadonlySet<number>>(readChecked);

  const total = TIPS.length;
  const done = checked.size;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const complete = total > 0 && done === total;

  const update = (next: ReadonlySet<number>) => {
    setChecked(next);
    saveChecked(next);
  };

  const toggle = (index: number) => {
    const next = new Set(checked);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    update(next);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-dt-muted">
        Vistorie sua casa e seu quintal semanalmente. Marque cada item que você já verificou.
      </p>

      {/* Progresso */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span>
            {done} de {total} itens verificados
          </span>
          <span className="tabular-nums text-emerald-700 hc:text-yellow-300">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Progresso da vistoria"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          className="h-2.5 overflow-hidden rounded-full bg-dt-surface-2 hc:border hc:border-yellow-400"
        >
          <motion.div
            className="h-full origin-left rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 hc:bg-yellow-300 hc:bg-none"
            initial={false}
            animate={{ scaleX: percent / 100 }}
            transition={{ type: 'spring', stiffness: 220, damping: 28 }}
          />
        </div>
      </div>

      <ul className="space-y-2">
        {TIPS.map((tip, index) => {
          const isChecked = checked.has(index);
          return (
            <li key={tip}>
              <motion.button
                type="button"
                onClick={() => toggle(index)}
                aria-pressed={isChecked}
                whileTap={{ scale: 0.98 }}
                className={`focus-ring flex min-h-11 w-full items-start gap-3 rounded-2xl border p-3 text-left transition-colors ${
                  isChecked
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950 hc:border-yellow-400 hc:bg-zinc-800 hc:text-yellow-300'
                    : 'border-dt-border bg-dt-surface-2 text-dt-text hover:border-slate-300'
                }`}
              >
                <motion.span
                  animate={{ scale: isChecked ? [1, 1.3, 1] : 1 }}
                  transition={{ duration: 0.3 }}
                  className="mt-0.5 shrink-0"
                >
                  <CheckCircle2
                    size={20}
                    aria-hidden
                    className={isChecked ? 'fill-emerald-100 text-emerald-600 hc:text-yellow-300' : 'text-slate-300'}
                  />
                </motion.span>
                <span className={`text-sm leading-relaxed ${isChecked ? 'font-semibold' : ''}`}>{tip}</span>
              </motion.button>
            </li>
          );
        })}
      </ul>

      <div role="status" aria-live="polite" className="empty:hidden">
        {complete && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-bold text-emerald-900 hc:border-yellow-400 hc:bg-zinc-900 hc:text-yellow-300"
          >
            <PartyPopper size={18} aria-hidden />
            Vistoria completa! Repita toda semana para manter o mosquito longe.
          </motion.p>
        )}
      </div>

      {done > 0 && (
        <button
          type="button"
          onClick={() => update(new Set())}
          className="focus-ring inline-flex min-h-10 items-center gap-2 rounded-xl border border-dt-border bg-dt-surface px-3.5 py-2 text-xs font-bold text-dt-muted transition-colors hover:text-dt-text"
        >
          <RotateCcw size={14} aria-hidden />
          Reiniciar vistoria
        </button>
      )}
    </div>
  );
}
