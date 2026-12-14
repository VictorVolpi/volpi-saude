import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

interface SymptomCardProps {
  symptoms: string[];
}

/** Checklist de sintomas (acompanhamento pessoal). Cada item é um botão com aria-pressed. */
export function SymptomCard({ symptoms }: SymptomCardProps) {
  const [checked, setChecked] = useState<ReadonlySet<number>>(new Set());

  const toggle = (index: number) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-dt-muted">Toque nos sintomas que você observa:</p>
        <span
          aria-live="polite"
          className="rounded-full bg-dt-surface-2 px-2.5 py-1 text-xs font-bold text-dt-muted hc:border hc:border-yellow-400"
        >
          {checked.size} de {symptoms.length} marcados
        </span>
      </div>

      <ul className="space-y-2">
        {symptoms.map((item, index) => {
          const isChecked = checked.has(index);
          return (
            <li key={item}>
              <motion.button
                type="button"
                onClick={() => toggle(index)}
                aria-pressed={isChecked}
                whileTap={{ scale: 0.98 }}
                className={`focus-ring flex min-h-11 w-full items-start gap-3 rounded-2xl border p-3 text-left transition-colors ${
                  isChecked
                    ? 'border-red-200 bg-red-50 text-red-950 hc:border-yellow-400 hc:bg-zinc-800 hc:text-yellow-300'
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
                    className={isChecked ? 'fill-red-100 text-red-500 hc:text-yellow-300' : 'text-slate-300'}
                  />
                </motion.span>
                <span className="text-sm leading-relaxed">{item}</span>
              </motion.button>
            </li>
          );
        })}
      </ul>

      <p className="text-xs leading-relaxed text-dt-muted">
        Esta marcação é só um apoio de acompanhamento e não substitui a avaliação de um profissional de saúde.
      </p>
    </div>
  );
}
