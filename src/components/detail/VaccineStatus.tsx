import { CheckCircle2, PhoneCall, XCircle } from 'lucide-react';

interface VaccineStatusProps {
  available: boolean;
  label: string;
  details: string;
}

/** Selo único de disponibilidade + detalhes da vacina. */
export function VaccineStatus({ available, label, details }: VaccineStatusProps) {
  const Icon = available ? CheckCircle2 : XCircle;

  return (
    <div className="space-y-3">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-bold hc:border-yellow-400 hc:bg-zinc-800 hc:text-yellow-300 ${
          available
            ? 'border-emerald-200 bg-emerald-100 text-emerald-800'
            : 'border-slate-200 bg-slate-100 text-slate-700'
        }`}
      >
        <Icon size={16} aria-hidden />
        {label}
      </span>

      <p className="text-sm leading-relaxed text-dt-text">{details}</p>

      {available && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-dt-muted">
          <span>Confirme a disponibilidade da dose na UBS ou pelo Disque Saúde 136.</span>
          <a
            href="tel:136"
            className="focus-ring inline-flex items-center gap-1 rounded-lg font-bold text-blue-700 underline underline-offset-2 hc:text-yellow-300"
          >
            <PhoneCall size={12} aria-hidden />
            Ligar 136
          </a>
        </p>
      )}
    </div>
  );
}
