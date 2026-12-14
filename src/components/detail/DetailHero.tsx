import { motion } from 'framer-motion';
import { Bug } from 'lucide-react';
import { categoryAccent, defaultCategoryAccent } from './tones';

interface DetailHeroProps {
  name: string;
  category: string;
  vector: string;
  imageUrl: string;
  imageAlt: string;
}

/** Capa da doença: imagem 16:9 com gradiente, categoria, nome e vetor. */
export function DetailHero({ name, category, vector, imageUrl, imageAlt }: DetailHeroProps) {
  const accent = (categoryAccent[category] ?? defaultCategoryAccent).onDark;

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-dt-border shadow-lg sm:aspect-[21/9]">
      {/* Zoom suave de entrada (só transform → 60fps) */}
      <motion.img
        src={imageUrl}
        alt={imageAlt}
        width={1672}
        height={941}
        fetchPriority="high"
        decoding="async"
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/40 to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="absolute inset-x-4 bottom-4 space-y-2 text-white sm:inset-x-6 sm:bottom-6"
      >
        <span className={`inline-block rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wider backdrop-blur-md ${accent}`}>
          {category}
        </span>
        <h2 className="text-3xl font-black tracking-tight drop-shadow-md sm:text-4xl">{name}</h2>
        <p className="flex items-start gap-1.5 text-sm text-slate-200">
          <Bug size={16} aria-hidden className="mt-0.5 shrink-0 text-blue-300" />
          <span>
            Vetor transmissor: <strong>{vector}</strong>
          </span>
        </p>
      </motion.div>
    </div>
  );
}
