import { Bug, ChevronRight } from 'lucide-react';
import type { DiseaseCardInfo } from '../data/diseases';
import { categoryAccent, defaultCategoryAccent } from './detail/tones';
import { ScaleOnHover } from './MotionPrimitives';

interface DiseaseCardProps {
  disease: DiseaseCardInfo;
  onOpen: (id: string) => void;
}

/** O vetor da Covid traz um parêntese longo; no card mostramos só a parte principal. */
const shortVector = (vector: string) => vector.replace(/\s*\(.*\)\s*$/, '');

/**
 * Card de doença com dois layouts no mesmo markup:
 *  - celular: linha compacta (miniatura + nome + vetor + categoria) → ~4 doenças por tela;
 *  - ≥ sm: card com imagem de fundo, mais escaneável em grade.
 * Um <button> real cobre o card (teclado, leitor de tela e foco visível).
 */
export default function DiseaseCard({ disease, onOpen }: DiseaseCardProps) {
  const accent = categoryAccent[disease.category] ?? defaultCategoryAccent;
  const vector = shortVector(disease.vector);

  return (
    <ScaleOnHover scale={1.02} lift={-4}>
      <article
        className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-l-4 border-slate-200/80 bg-white p-2.5 shadow-sm transition-shadow duration-300 hover:shadow-xl sm:block sm:h-60 sm:rounded-3xl sm:border-l sm:border-slate-200/60 sm:p-0 sm:shadow-lg ${accent.bar} sm:border-l-slate-200/60`}
      >
        {/* Imagem: miniatura no celular, fundo total em ≥ sm */}
        <div className="relative h-[72px] w-32 shrink-0 overflow-hidden rounded-xl bg-slate-200 sm:absolute sm:inset-0 sm:h-full sm:w-full sm:rounded-none">
          <img
            src={disease.imageUrl}
            alt=""
            width={1672}
            height={941}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
        </div>
        <div className="absolute inset-0 hidden bg-gradient-to-t from-slate-950 via-slate-900/55 to-slate-900/10 sm:block" />

        {/* Botão que cobre todo o card */}
        <button
          type="button"
          onClick={() => onOpen(disease.id)}
          aria-label={`Ver detalhes: ${disease.name}`}
          className="absolute inset-0 z-20 rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-500 sm:rounded-3xl sm:focus-visible:ring-blue-300"
        />

        <div className="pointer-events-none relative z-10 min-w-0 flex-1 sm:flex sm:h-full sm:flex-col sm:p-5 sm:text-white">
          {/* ≥ sm: chips no topo */}
          <div className="hidden items-center justify-between gap-2 sm:flex">
            <span className={`rounded-full border px-3 py-1 text-xs font-bold backdrop-blur-md ${accent.onDark}`}>
              {disease.category}
            </span>
            <span className="inline-flex min-w-0 items-center gap-1 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-md">
              <Bug size={12} aria-hidden className="shrink-0 text-blue-200" />
              <span className="truncate">{vector}</span>
            </span>
          </div>

          <div className="space-y-1 sm:mt-auto sm:space-y-3">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold leading-tight text-slate-900 sm:text-2xl sm:font-black sm:text-white sm:drop-shadow-md">
                {disease.name}
              </h3>
              {/* Celular: vetor e categoria em texto */}
              <p className="flex items-center gap-1 truncate text-xs font-medium text-slate-500 sm:hidden">
                <Bug size={12} aria-hidden className="shrink-0" />
                <span className="truncate">{vector}</span>
              </p>
              <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold sm:hidden ${accent.onLight}`}>
                {disease.category}
              </span>
            </div>

            <div className="hidden items-center justify-between border-t border-white/15 pt-3 sm:flex">
              <span className="text-sm font-bold text-blue-100 group-hover:underline">Ver detalhes do quadro</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 shadow-md transition-all group-hover:scale-110 group-hover:bg-blue-500">
                <ChevronRight size={18} aria-hidden />
              </span>
            </div>
          </div>
        </div>

        <ChevronRight
          aria-hidden
          size={20}
          className="relative z-10 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 sm:hidden"
        />
      </article>
    </ScaleOnHover>
  );
}
