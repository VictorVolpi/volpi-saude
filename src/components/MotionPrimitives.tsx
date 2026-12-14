import { forwardRef, useEffect, useRef, type ReactNode } from 'react';
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  type HTMLMotionProps,
  type Variants,
} from 'framer-motion';
import { EASE_OUT, staggerItemVariants } from './motionPresets';

/**
 * Primitivos de animação do VOLPI Saúde.
 *
 * Princípios:
 *  - Só animam `opacity` e `transform` (compositor da GPU → 60fps).
 *  - Respeitam `prefers-reduced-motion`: o <MotionConfig reducedMotion="user">
 *    do App desliga transformações, e os loops infinitos daqui são
 *    desativados explicitamente via useReducedMotion().
 */

/* -------------------------------------------------------------------------- */
/* Transição de páginas                                                       */
/* -------------------------------------------------------------------------- */

const pageVariants: Record<'tab' | 'detail', Variants> = {
  tab: {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_OUT } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.15, ease: 'easeIn' } },
  },
  detail: {
    initial: { opacity: 0, x: 36 },
    animate: { opacity: 1, x: 0, transition: { duration: 0.35, ease: EASE_OUT } },
    exit: { opacity: 0, x: 36, transition: { duration: 0.18, ease: 'easeIn' } },
  },
};

interface PageTransitionProps {
  children: ReactNode;
  /** 'tab' = fade + subida (abas); 'detail' = deslize lateral (estilo push nativo). */
  variant?: 'tab' | 'detail';
}

/** Envolve uma tela inteira; use com <AnimatePresence> e uma `key` por tela. */
export function PageTransition({ children, variant = 'tab' }: PageTransitionProps) {
  return (
    <motion.div
      variants={pageVariants[variant]}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* FadeInUp                                                                   */
/* -------------------------------------------------------------------------- */

interface FadeInUpProps extends Omit<HTMLMotionProps<'div'>, 'initial' | 'animate' | 'whileInView'> {
  delay?: number;
  /** Distância (px) percorrida de baixo para cima. */
  distance?: number;
  duration?: number;
}

/** Entrada suave de baixo para cima quando o elemento aparece na tela. */
export function FadeInUp({
  children,
  delay = 0,
  distance = 24,
  duration = 0.5,
  ...rest
}: FadeInUpProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration, delay, ease: EASE_OUT }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Stagger                                                                    */
/* -------------------------------------------------------------------------- */

const containerVariants = (stagger: number, delayChildren: number): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
});

interface StaggerContainerProps
  extends Omit<HTMLMotionProps<'div'>, 'variants' | 'initial' | 'animate' | 'whileInView'> {
  stagger?: number;
  delayChildren?: number;
  /** true = só dispara quando o container entra na viewport (listas longas). */
  inView?: boolean;
}

/** Container de animação em cascata. Filhos devem ser <StaggerItem>. */
export function StaggerContainer({
  children,
  stagger = 0.08,
  delayChildren = 0,
  inView = false,
  ...rest
}: StaggerContainerProps) {
  const variants = containerVariants(stagger, delayChildren);

  if (inView) {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '0px 0px -60px 0px' }}
        {...rest}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div variants={variants} initial="hidden" animate="show" {...rest}>
      {children}
    </motion.div>
  );
}

/** Item de lista em cascata. Aceita `layout` e funciona dentro de AnimatePresence. */
export const StaggerItem = forwardRef<HTMLDivElement, Omit<HTMLMotionProps<'div'>, 'variants'>>(
  function StaggerItem({ children, ...rest }, ref) {
    return (
      <motion.div ref={ref} variants={staggerItemVariants} {...rest}>
        {children}
      </motion.div>
    );
  }
);

/* -------------------------------------------------------------------------- */
/* Micro-interações de toque / hover                                          */
/* -------------------------------------------------------------------------- */

interface ScaleOnHoverProps extends HTMLMotionProps<'div'> {
  /** Quanto cresce no hover (1.03 = 3%). */
  scale?: number;
  /** Elevação (px, negativo sobe) aplicada junto ao hover. */
  lift?: number;
}

/** Micro-interação tátil: cresce/eleva ao passar o mouse e “afunda” ao clicar. */
export function ScaleOnHover({
  children,
  scale = 1.03,
  lift = -4,
  ...rest
}: ScaleOnHoverProps) {
  return (
    <motion.div
      whileHover={{ scale, y: lift }}
      whileTap={{ scale: 0.97, y: 0 }}
      transition={{ type: 'spring', stiffness: 350, damping: 24 }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* AnimatedCounter                                                            */
/* -------------------------------------------------------------------------- */

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/** Contagem animada de 0 até `value` quando entra na tela. */
export function AnimatedCounter({
  value,
  duration = 1.2,
  prefix = '',
  suffix = '',
  className,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    const node = ref.current;
    if (!node || reduceMotion || !inView) return;

    const controls = animate(0, value, {
      duration,
      ease: 'easeOut',
      onUpdate: (latest) => {
        node.textContent = `${prefix}${Math.round(latest)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value, duration, prefix, suffix]);

  return (
    <span ref={ref} className={className}>
      {`${prefix}${reduceMotion ? value : 0}${suffix}`}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Float (flutuação suave contínua)                                           */
/* -------------------------------------------------------------------------- */

interface FloatProps extends Omit<HTMLMotionProps<'div'>, 'animate' | 'transition'> {
  /** Deslocamento vertical máximo em px. */
  y?: number;
  /** Deslocamento horizontal máximo em px. */
  x?: number;
  /** Variação de escala (0.08 = ±8%). */
  scale?: number;
  duration?: number;
  delay?: number;
  as?: 'div' | 'span';
}

/** Flutuação suave infinita (brilhos de fundo, cards de destaque). Estática se reduced-motion. */
export function Float({
  children,
  y = 10,
  x = 0,
  scale = 0,
  duration = 6,
  delay = 0,
  as = 'div',
  ...rest
}: FloatProps) {
  const reduceMotion = useReducedMotion();
  const Tag = (as === 'span' ? motion.span : motion.div) as typeof motion.div;

  return (
    <Tag
      animate={
        reduceMotion
          ? undefined
          : {
              y: [0, -y, 0],
              x: x ? [0, x, 0] : 0,
              scale: scale ? [1, 1 + scale, 1] : 1,
            }
      }
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/* RadarPulse (consulta de GPS / API)                                         */
/* -------------------------------------------------------------------------- */

interface RadarPulseProps {
  children?: ReactNode;
  className?: string;
}

/** Anéis de radar expandindo ao redor do conteúdo (ícone). Anel estático se reduced-motion. */
export function RadarPulse({ children, className = '' }: RadarPulseProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className={`relative flex h-24 w-24 items-center justify-center ${className}`}>
      {reduceMotion ? (
        <span className="absolute inset-0 rounded-full border-2 border-blue-400/50" />
      ) : (
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full border-2 border-blue-400"
            initial={{ scale: 0.4, opacity: 0.7 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 2.4, delay: i * 0.8, repeat: Infinity, ease: 'easeOut' }}
          />
        ))
      )}
      <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/40">
        {children}
      </div>
    </div>
  );
}
