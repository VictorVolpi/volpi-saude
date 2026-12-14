import { useCallback, useEffect, useRef, useState } from 'react';

export type ToastKind = 'success' | 'error';

export interface ToastMessage {
  id: number;
  text: string;
  kind: ToastKind;
}

/** Toast único e temporário (o mais recente substitui o anterior). */
export function useToast(durationMs = 2600) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const idRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const show = useCallback(
    (text: string, kind: ToastKind = 'success') => {
      window.clearTimeout(timerRef.current);
      idRef.current += 1;
      setToast({ id: idRef.current, text, kind });
      timerRef.current = window.setTimeout(() => setToast(null), durationMs);
    },
    [durationMs]
  );

  const dismiss = useCallback(() => {
    window.clearTimeout(timerRef.current);
    setToast(null);
  }, []);

  return { toast, show, dismiss };
}
