import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Share2, Activity, Check } from 'lucide-react';

interface HeaderProps {
  title: string;
  onBack: () => void;
  color?: string;
  subtitle?: string;
  showShare?: boolean;
}

export default function Header({
  title,
  onBack,
  color = 'bg-white/90',
  subtitle,
  showShare = true,
}: HeaderProps) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const showFeedback = (message: string) => {
    setFeedback(message);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setFeedback(null), 2200);
  };

  const handleShare = async () => {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${title} - VOLPI Saúde`,
          text: `Confira as informações epidemiológicas sobre ${title} no portal VOLPI Saúde.`,
          url,
        });
      } catch {
        // Compartilhamento cancelado pelo usuário
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      showFeedback('Link copiado!');
    } catch {
      showFeedback('Não foi possível copiar o link.');
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 ${color} backdrop-blur-xl border-b border-slate-200/80 shadow-sm transition-all duration-300 hc:border-yellow-400 hc:bg-black`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 py-3.5">
        {/* Esquerda: Botão Voltar + Título e Subtítulo */}
        <div className="flex items-center gap-3.5">
          <motion.button
            type="button"
            onClick={onBack}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            className="focus-ring group flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100/90 text-slate-700 transition-colors duration-200 hover:bg-blue-600 hover:text-white shadow-xs border border-slate-200/60 hc:border-yellow-400 hc:bg-zinc-900 hc:text-yellow-300"
            aria-label="Voltar para a página anterior"
          >
            <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-0.5" />
          </motion.button>

          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-slate-900 leading-tight tracking-tight hc:text-yellow-300">
                {title}
              </h1>
            </div>

            {subtitle && (
              <p className="text-xs text-slate-500 font-semibold flex items-center gap-1.5 hc:text-yellow-200">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                <span>{subtitle}</span>
              </p>
            )}
          </div>
        </div>

        {/* Direita: Ações Rápidas (Compartilhar & Badge VOLPI) */}
        <div className="flex items-center gap-2">
          {showShare && (
            <div className="relative">
              <motion.button
                type="button"
                onClick={handleShare}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                className="focus-ring flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100/80 text-slate-600 transition-colors duration-200 hover:bg-slate-200 hover:text-slate-900 border border-slate-200/60 hc:border-yellow-400 hc:bg-zinc-900 hc:text-yellow-300"
                aria-label="Compartilhar página"
                title="Compartilhar"
              >
                <Share2 className="h-4.5 w-4.5" />
              </motion.button>

              {/* Feedback não-bloqueante (substitui o alert) */}
              <span role="status" aria-live="polite" className="absolute right-0 top-12">
                {feedback && (
                  <motion.span
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white shadow-lg"
                  >
                    <Check size={12} />
                    {feedback}
                  </motion.span>
                )}
              </span>
            </div>
          )}

          <div className="hidden sm:flex items-center gap-1.5 bg-blue-50 border border-blue-200/80 px-3 py-1.5 rounded-2xl text-blue-700 text-xs font-black shadow-2xs">
            <Activity className="h-3.5 w-3.5 text-blue-600 animate-pulse" />
            <span>VOLPI Saúde</span>
          </div>
        </div>
      </div>
    </header>
  );
}
