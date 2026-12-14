import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface SectionNavItem {
  id: string;
  label: string;
}

interface SectionNavProps {
  /** Mantenha estável (constante de módulo): é dependência do observer. */
  items: readonly SectionNavItem[];
}

/** Atalhos fixos para as seções da página (as páginas são longas no celular). */
export function SectionNav({ items }: SectionNavProps) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(items[0]?.id ?? '');

  // Scrollspy: destaca a seção que está no topo da área visível
  useEffect(() => {
    const targets = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-140px 0px -55% 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  const goTo = (id: string) => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <nav
      aria-label="Seções da página"
      className="sticky top-[68px] z-30 -mx-4 bg-dt-bg/90 px-4 py-2 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:px-2"
    >
      <ul className="scrollbar-none flex gap-2 overflow-x-auto">
        {items.map((item) => {
          const selected = item.id === active;
          return (
            <li key={item.id} className="shrink-0">
              <button
                type="button"
                onClick={() => goTo(item.id)}
                aria-current={selected ? 'true' : undefined}
                className={`focus-ring relative min-h-10 rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                  selected
                    ? 'border-transparent text-white hc:text-black'
                    : 'border-dt-border bg-dt-surface text-dt-muted hover:text-dt-text'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="detailSectionPill"
                    className="absolute inset-0 rounded-full bg-blue-600 shadow-md shadow-blue-600/25 hc:bg-yellow-300"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
