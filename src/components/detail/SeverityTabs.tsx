import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { SeverityLevel } from '../../data/diseaseDetails';
import { levelBadgeStyles, severityBarStyles } from './tones';

interface SeverityTabsProps {
  levels: SeverityLevel[];
}

/** Abas de gravidade/fases (WAI-ARIA tabs): setas, Home e End navegam; o painel anima a troca. */
export function SeverityTabs({ levels }: SeverityTabsProps) {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number) => {
    setActive(index);
    tabRefs.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = levels.length - 1;
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        select(active === last ? 0 : active + 1);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        select(active === 0 ? last : active - 1);
        break;
      case 'Home':
        event.preventDefault();
        select(0);
        break;
      case 'End':
        event.preventDefault();
        select(last);
        break;
    }
  };

  const current = levels[active];
  const tabId = (i: number) => `${baseId}-tab-${i}`;
  const panelId = `${baseId}-panel`;

  return (
    <div className="space-y-3">
      <div className="relative">
        <div
          role="tablist"
          aria-label="Graus e formas clínicas"
          onKeyDown={onKeyDown}
          className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        >
          {levels.map((level, index) => {
            const selected = index === active;
            return (
              <button
                key={level.title}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={tabId(index)}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(index)}
                className={`focus-ring relative flex min-h-11 shrink-0 items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-bold whitespace-nowrap transition-colors ${
                  selected
                    ? 'border-transparent text-amber-900 hc:text-yellow-300'
                    : 'border-transparent text-dt-muted hover:bg-dt-surface-2'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId={`${baseId}-pill`}
                    className="absolute inset-0 rounded-2xl border border-amber-400 bg-amber-50 shadow-sm hc:border-yellow-400 hc:bg-zinc-800"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10">{level.title}</span>
                {level.level && level.tone && (
                  <span
                    className={`relative z-10 rounded-full border px-2 py-0.5 text-xs font-bold hc:border-yellow-400 hc:bg-transparent hc:text-yellow-300 ${levelBadgeStyles[level.tone]}`}
                  >
                    {level.level}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {/* Indício de rolagem horizontal quando as abas não cabem */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-dt-surface to-transparent sm:hidden"
        />
      </div>

      <div id={panelId} role="tabpanel" aria-labelledby={tabId(active)} tabIndex={0} className="focus-ring rounded-2xl">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className={`rounded-2xl border-l-4 bg-amber-50/70 p-4 text-amber-950 hc:bg-zinc-800 hc:text-yellow-100 sm:p-5 ${
              severityBarStyles[current.tone ?? 'warning']
            } hc:border-yellow-400`}
          >
            <h3 className="mb-1 text-base font-bold">{current.title}</h3>
            <p className="text-sm leading-relaxed">{current.desc}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
