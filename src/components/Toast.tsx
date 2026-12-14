import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { ToastMessage } from '../hooks/useToast';

interface ToastRegionProps {
  toast: ToastMessage | null;
}

/**
 * Região de aviso temporário, acima do BottomNav. A região live fica sempre montada
 * (necessário para leitores de tela anunciarem o texto novo).
 */
export function ToastRegion({ toast }: ToastRegionProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[55] flex justify-center px-4"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className={`pointer-events-auto flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-2xl ${
              toast.kind === 'success' ? 'bg-slate-900' : 'bg-rose-700'
            }`}
          >
            {toast.kind === 'success' ? (
              <CheckCircle2 size={18} className="text-emerald-400" aria-hidden />
            ) : (
              <AlertCircle size={18} aria-hidden />
            )}
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
