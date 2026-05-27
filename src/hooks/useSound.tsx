import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

const STORAGE_KEY = 'door2-sound-on';

export type Cue =
  | 'click'
  | 'strong'
  | 'reasonable'
  | 'risky'
  | 'missed'
  | 'complete'
  | 'finish';

export type SoundApi = {
  enabled: boolean;
  setEnabled: (next: boolean) => void;
  play: (cue: Cue) => void;
};

const SoundContext = createContext<SoundApi | null>(null);

/**
 * Web Audio API tone generator. No asset files. Off by default; toggle
 * persists in localStorage. AudioContext is created lazily on the first
 * user gesture so we don't trip browser autoplay policies.
 */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const ctxRef = useRef<AudioContext | null>(null);

  const ensureCtx = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (ctxRef.current) return ctxRef.current;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    try {
      ctxRef.current = new Ctx();
    } catch {
      ctxRef.current = null;
    }
    return ctxRef.current;
  }, []);

  const setEnabled = useCallback(
    (next: boolean) => {
      setEnabledState(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      if (next) ensureCtx();
    },
    [ensureCtx],
  );

  const playTone = useCallback(
    (
      freq: number,
      duration: number,
      type: OscillatorType = 'sine',
      gainPeak = 0.06,
      startOffset = 0,
    ) => {
      const ctx = ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },
    [ensureCtx],
  );

  const play = useCallback(
    (cue: Cue) => {
      if (!enabled) return;
      switch (cue) {
        case 'click':
          playTone(420, 0.05, 'triangle', 0.04);
          break;
        case 'strong':
          // Major triad — C5, E5, G5
          playTone(523.25, 0.18, 'sine', 0.05, 0);
          playTone(659.25, 0.18, 'sine', 0.05, 0.06);
          playTone(783.99, 0.24, 'sine', 0.06, 0.12);
          break;
        case 'reasonable':
          playTone(523.25, 0.22, 'sine', 0.05);
          break;
        case 'risky':
          // Minor 2nd downbeat — uneasy without being harsh
          playTone(440, 0.12, 'sine', 0.05, 0);
          playTone(415.3, 0.18, 'sine', 0.05, 0.08);
          break;
        case 'missed':
          playTone(196, 0.22, 'sine', 0.06);
          break;
        case 'complete':
          playTone(523.25, 0.14, 'triangle', 0.05, 0);
          playTone(659.25, 0.14, 'triangle', 0.05, 0.08);
          playTone(880, 0.22, 'triangle', 0.06, 0.16);
          break;
        case 'finish':
          playTone(261.63, 0.6, 'sine', 0.04, 0);
          playTone(329.63, 0.6, 'sine', 0.04, 0);
          playTone(392.0, 0.6, 'sine', 0.04, 0);
          playTone(523.25, 0.7, 'sine', 0.05, 0.05);
          break;
      }
    },
    [enabled, playTone],
  );

  // Suspend the context when the page is hidden; resume on focus.
  useEffect(() => {
    const onVis = () => {
      const ctx = ctxRef.current;
      if (!ctx) return;
      if (document.hidden) void ctx.suspend?.();
      else if (enabled) void ctx.resume?.();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [enabled]);

  const api = useMemo<SoundApi>(
    () => ({ enabled, setEnabled, play }),
    [enabled, setEnabled, play],
  );

  return <SoundContext.Provider value={api}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundApi {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    // Safe fallback for tests / standalone renders
    return {
      enabled: false,
      setEnabled: () => {},
      play: () => {},
    };
  }
  return ctx;
}
