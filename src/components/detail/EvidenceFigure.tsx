import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2, X } from 'lucide-react';
import type { DetailFigure } from '../../data/diseaseDetails';

/**
 * Ilustração/infográfico da seção. As imagens trazem texto, então:
 *  - proporção 16:9 reservada (sem salto de layout) e carregamento preguiçoso;
 *  - botão "Ampliar" abre a imagem grande (rolável no celular);
 *  - o `alt` descreve a imagem e a legenda visível é só a dica de ação (sem leitura dupla).
 */
export function EvidenceFigure({ src, alt }: DetailFigure) {
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <figure className="overflow-hidden rounded-2xl border border-dt-border bg-dt-surface-2">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          className="focus-ring group relative block w-full cursor-zoom-in overflow-hidden"
          aria-label={`Ampliar imagem: ${alt}`}
        >
          <img
            src={src}
            alt={alt}
            width={1672}
            height={941}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            className={`aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.03] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <span
            aria-hidden
            className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm"
          >
            <Maximize2 size={12} />
            Ampliar
          </span>
        </button>
      </figure>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              key="lightbox"
              role="dialog"
              aria-modal="true"
              aria-label={alt}
              className="fixed inset-0 z-[60] flex flex-col bg-black/90"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            >
              <div className="flex justify-end p-3">
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white outline-none transition-colors hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-white"
                  aria-label="Fechar imagem ampliada"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="flex-1 overflow-auto px-3 pb-6" onClick={(e) => e.stopPropagation()}>
                <motion.img
                  src={src}
                  alt={alt}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25 }}
                  className="mx-auto w-[220vw] max-w-none rounded-xl sm:w-full sm:max-w-5xl"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
