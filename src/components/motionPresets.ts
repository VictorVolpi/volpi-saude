import type { Variants } from 'framer-motion';

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Variantes de item em cascata (usadas por <StaggerItem>). */
export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: EASE_OUT },
  },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.18 } },
};

/** Props prontas para espalhar em qualquer `motion.button`, `motion.a`, etc. */
export const hoverTapProps = {
  whileHover: { scale: 1.04 },
  whileTap: { scale: 0.95 },
  transition: { type: 'spring', stiffness: 400, damping: 22 },
} as const;
