import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { FadeInUp } from '../MotionPrimitives';
import { sectionToneChip, type SectionTone } from './tones';

interface SectionCardProps {
  /** Âncora da seção (usada pelo SectionNav). O título recebe `${id}-heading`. */
  id: string;
  title: string;
  icon: LucideIcon;
  tone: SectionTone;
  /** Classes do item da grade (ex.: md:col-span-2). */
  className?: string;
  /** Conteúdo opcional à direita do título. */
  action?: ReactNode;
  children: ReactNode;
}

/** Cartão de seção padrão das telas de detalhe: ícone + título + conteúdo. */
export function SectionCard({ id, title, icon: Icon, tone, className = '', action, children }: SectionCardProps) {
  const headingId = `${id}-heading`;

  return (
    <FadeInUp className={className}>
      <section
        id={id}
        aria-labelledby={headingId}
        className="h-full scroll-mt-36 space-y-4 rounded-3xl border border-dt-border bg-dt-surface p-5 text-dt-text shadow-sm sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${sectionToneChip[tone]}`}>
              <Icon size={22} aria-hidden />
            </div>
            <h2 id={headingId} className="text-base font-extrabold tracking-tight sm:text-lg">
              {title}
            </h2>
          </div>
          {action}
        </div>

        {children}
      </section>
    </FadeInUp>
  );
}
