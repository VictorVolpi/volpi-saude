import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type NarrationState = 'idle' | 'speaking' | 'paused';

const MAX_CHUNK = 200;

/**
 * Divide o texto em trechos curtos. O Chrome interrompe falas longas (~15 s) e o
 * `pause()` é pouco confiável em alguns navegadores móveis; com trechos curtos,
 * "pausar" vira cancelar e "continuar" retoma do trecho em que parou.
 */
export function splitIntoChunks(text: string): string[] {
  const sentences = text.replace(/\s+/g, ' ').trim().match(/[^.!?;]+[.!?;]?/g) ?? [];
  const chunks: string[] = [];

  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;

    if (sentence.length <= MAX_CHUNK) {
      chunks.push(sentence);
      continue;
    }

    // Frase longa: quebra nas vírgulas, agrupando até o limite
    let current = '';
    for (const part of sentence.split(/,\s+/)) {
      const candidate = current ? `${current}, ${part}` : part;
      if (candidate.length > MAX_CHUNK && current) {
        chunks.push(current);
        current = part;
      } else {
        current = candidate;
      }
    }
    if (current) chunks.push(current);
  }

  return chunks;
}

function isSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

function pickPortugueseVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().replace('_', '-') === 'pt-br') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('pt'))
  );
}

/** Narração do conteúdo da página via Web Speech API, sem `alert()` e com erro inline. */
export function useSpeechNarration(text: string) {
  const supported = useMemo(isSupported, []);
  const chunks = useMemo(() => splitIntoChunks(text), [text]);

  const [state, setState] = useState<NarrationState>('idle');
  const [error, setError] = useState<string | null>(null);

  const indexRef = useRef(0);
  const runRef = useRef(0); // invalida callbacks de execuções antigas (cancel() dispara onerror)

  const speakFrom = useCallback(
    (start: number) => {
      if (!supported) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const run = ++runRef.current;
      setError(null);
      setState('speaking');

      const speakChunk = (i: number) => {
        if (run !== runRef.current) return;
        if (i >= chunks.length) {
          indexRef.current = 0;
          setState('idle');
          return;
        }

        indexRef.current = i;
        const utterance = new SpeechSynthesisUtterance(chunks[i]);
        utterance.lang = 'pt-BR';
        utterance.rate = 1;
        const voice = pickPortugueseVoice();
        if (voice) utterance.voice = voice;

        utterance.onend = () => speakChunk(i + 1);
        utterance.onerror = (event) => {
          if (run !== runRef.current) return;
          if (event.error === 'canceled' || event.error === 'interrupted') return;
          setState('idle');
          setError('Não foi possível reproduzir o áudio neste dispositivo.');
        };

        synth.speak(utterance);
      };

      speakChunk(start);
    },
    [chunks, supported]
  );

  const pause = useCallback(() => {
    runRef.current += 1;
    window.speechSynthesis.cancel();
    setState('paused');
  }, []);

  const stop = useCallback(() => {
    if (!supported) return;
    runRef.current += 1;
    window.speechSynthesis.cancel();
    indexRef.current = 0;
    setState('idle');
  }, [supported]);

  /** Ouvir → Pausar → Continuar */
  const toggle = useCallback(() => {
    if (!supported) {
      setError('A narração por voz não é suportada neste navegador.');
      return;
    }
    if (state === 'speaking') pause();
    else if (state === 'paused') speakFrom(indexRef.current);
    else speakFrom(0);
  }, [state, supported, pause, speakFrom]);

  // Para a fala ao sair da página ou quando o texto muda
  useEffect(() => {
    return () => {
      runRef.current += 1;
      if (isSupported()) window.speechSynthesis.cancel();
    };
  }, [text]);

  return { supported, state, error, toggle, stop };
}
