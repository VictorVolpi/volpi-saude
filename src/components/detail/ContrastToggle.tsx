import { motion } from 'framer-motion';
import { Eye } from 'lucide-react';

interface ContrastToggleProps {
  highContrast: boolean;
  onToggle: () => void;
}

/** Botão de alto contraste para uso sobre fundos escuros (banners e painel de acessibilidade). */
export function ContrastToggle({ highContrast, onToggle }: ContrastToggleProps) {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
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
  );
}
