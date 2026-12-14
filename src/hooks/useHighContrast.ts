import { useCallback, useState } from 'react';

const STORAGE_KEY = 'volpi:high-contrast';

function readInitial(): boolean {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored !== null) return stored === '1';
  } catch {
    // localStorage indisponível (modo privado, bloqueio): segue sem persistir
  }
  // Sem preferência salva: respeita a configuração do sistema (prefers-contrast: more)
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-contrast: more)').matches;
}

/**
 * Alto contraste das telas de detalhe. A preferência é lembrada entre visitas.
 * Use `data-contrast={highContrast ? 'high' : undefined}` no container `.detail-theme`.
 */
export function useHighContrast() {
  const [enabled, setEnabled] = useState<boolean>(readInitial);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignora: a preferência só não será lembrada
      }
      return next;
    });
  }, []);

  return { highContrast: enabled, toggleHighContrast: toggle };
}
