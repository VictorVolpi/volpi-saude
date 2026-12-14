import { ArrowRight, CalendarClock, Syringe, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Immunizer, ImmunizerStatus } from '../data/vaccines';
import { SeverityAlert } from './detail/SeverityAlert';
import { ScaleOnHover } from './MotionPrimitives';
import { hoverTapProps } from './motionPresets';

interface ImmunizerCardProps {
  immunizer: Immunizer;
  /** Pré-seleciona a vacina e leva o usuário à busca de unidades. */
  onFindUnits: (groupId: string) => void;
}

// Selos sólidos (contraste AA sobre o gradiente escuro do cabeçalho)
const STATUS_BADGE: Record<ImmunizerStatus, string> = {
  available: 'bg-emerald-500 text-emerald-950',
  rollout: 'bg-sky-400 text-sky-950',
  suspended: 'bg-amber-400 text-amber-950',
  discontinued: 'bg-slate-300 text-slate-900',
};

/** Card de imunizante: status em destaque, dados-chave escaneáveis e aviso importante. */
export default function ImmunizerCard({ immunizer, onFindUnits }: ImmunizerCardProps) {
  const { name, lab, description, ageRange, doses, status, statusLabel, notice, groupId } = immunizer;
  const hasFacts = Boolean(ageRange || doses);
  // Vacina suspensa ou cancelada não leva o usuário a procurar um posto
  const canApply = status === 'available' || status === 'rollout';

  return (
    <ScaleOnHover scale={1.01} lift={-3}>
      <article
        aria-labelledby={`imm-${immunizer.id}`}
        className="overflow-hidden rounded-3xl border border-dt-border bg-dt-surface text-dt-text shadow-md transition-shadow duration-300 hover:shadow-xl"
      >
        <div className="relative space-y-3 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 p-5 text-white hc:bg-black hc:bg-none hc:border-b hc:border-yellow-400">
          <Syringe
            aria-hidden
            size={92}
            strokeWidth={1}
            className="pointer-events-none absolute -right-2 -top-1 text-white opacity-15"
          />
          <span
            className={`relative inline-block rounded-full px-3 py-1 text-xs font-black uppercase tracking-wide hc:bg-yellow-300 hc:text-black ${STATUS_BADGE[status]}`}
          >
            {statusLabel}
          </span>
          <div className="relative">
            <h3 id={`imm-${immunizer.id}`} className="text-xl font-black leading-tight">
              {name}
            </h3>
            {lab && <p className="text-sm font-semibold text-blue-100 hc:text-yellow-200">{lab}</p>}
          </div>
        </div>

        <div className="space-y-4 p-5">
          <p className="text-sm leading-relaxed text-dt-text">{description}</p>

          {hasFacts ? (
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ageRange && (
                <div className="rounded-2xl border border-dt-border bg-dt-surface-2 p-3.5">
                  <dt className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-dt-muted">
                    <Users size={14} aria-hidden /> Faixa etária
                  </dt>
                  <dd className="mt-1 text-sm font-extrabold">{ageRange}</dd>
                </div>
              )}
              {doses && (
                <div className="rounded-2xl border border-dt-border bg-dt-surface-2 p-3.5">
                  <dt className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-dt-muted">
                    <CalendarClock size={14} aria-hidden /> Esquema de doses
                  </dt>
                  <dd className="mt-1 text-sm font-extrabold">{doses}</dd>
                </div>
              )}
            </dl>
          ) : canApply ? (
            <p className="rounded-2xl border border-dt-border bg-dt-surface-2 p-3.5 text-sm text-dt-muted">
              Faixa etária e esquema de doses: confirme com a UBS ou pelo Disque Saúde 136.
            </p>
          ) : null}

          {notice && (
            <SeverityAlert compact tone={notice.tone} title={notice.title}>
              {notice.text}
            </SeverityAlert>
          )}

          {canApply && (
            <motion.button
              type="button"
              onClick={() => onFindUnits(groupId)}
              {...hoverTapProps}
              className="focus-ring flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-extrabold text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-blue-500 hc:bg-yellow-300 hc:text-black"
            >
              <span>Encontrar unidade para esta vacina</span>
              <ArrowRight size={16} aria-hidden />
            </motion.button>
          )}
        </div>
      </article>
    </ScaleOnHover>
  );
}
