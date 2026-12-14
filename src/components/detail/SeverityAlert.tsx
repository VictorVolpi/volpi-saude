import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, type LucideIcon } from 'lucide-react';
import type { Tone } from '../../data/diseaseDetails';
import { FadeInUp } from '../MotionPrimitives';
import { alertToneStyles } from './tones';

const ICONS: Record<Tone, LucideIcon> = {
  warning: AlertTriangle,
  danger: ShieldAlert,
  info: Info,
  success: CheckCircle2,
};

interface SeverityAlertProps {
  title: string;
  tone?: Tone;
  /** Versão menor para avisos dentro de cartões (sem animação de entrada própria). */
  compact?: boolean;
  children: ReactNode;
}

/** Aviso padronizado (saúde pública / sinais de alarme). Único estilo em todo o app. */
export function SeverityAlert({ title, tone = 'warning', compact = false, children }: SeverityAlertProps) {
  const Icon = ICONS[tone];
  const styles = alertToneStyles[tone];

  const box = (
    <aside
      role="note"
      className={`flex items-start border hc:border-yellow-400 hc:bg-zinc-900 hc:bg-none hc:text-yellow-300 ${styles.box} ${
        compact ? 'gap-3 rounded-2xl p-3' : 'gap-4 rounded-3xl p-4 shadow-sm sm:p-5'
      }`}
    >
      <div
        className={`shrink-0 shadow-md hc:bg-yellow-400 hc:text-black ${styles.icon} ${
          compact ? 'rounded-xl p-1.5' : 'rounded-2xl p-2.5'
        }`}
      >
        <Icon size={compact ? 16 : 20} aria-hidden />
      </div>
      <div className="space-y-0.5">
        {compact ? (
          <p className="text-sm font-extrabold">{title}</p>
        ) : (
          <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
        )}
        <p className={`font-medium leading-relaxed ${compact ? 'text-xs sm:text-sm' : 'text-sm'}`}>{children}</p>
      </div>
    </aside>
  );

  return compact ? box : <FadeInUp>{box}</FadeInUp>;
}
