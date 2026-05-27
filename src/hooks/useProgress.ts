import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  GameItemResult,
  Phase,
  RoundResult,
} from '../types/course';

const STORAGE_KEY = 'door2-progress-v4';

export type ReflectionPicks = {
  doMoreOfId: string | null;
  stopId: string | null;
};

export type Progress = {
  phase: Phase;
  /** Set of principle ids the learner has unlocked in the discovery activity. */
  discoveredPrincipleIds: string[];
  /** Per-round results, indexed by round id. */
  roundResults: Record<string, RoundResult>;
  reflection: ReflectionPicks;
  completedAt: string | null;
};

export const initialProgress: Progress = {
  phase: { kind: 'landing' },
  discoveredPrincipleIds: [],
  roundResults: {},
  reflection: { doMoreOfId: null, stopId: null },
  completedAt: null,
};

function read(): Progress | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Progress;
    if (!parsed || typeof parsed !== 'object' || !parsed.phase) return null;
    return { ...initialProgress, ...parsed };
  } catch {
    return null;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(() => read() ?? initialProgress);
  const writeTimer = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (writeTimer.current !== null) window.clearTimeout(writeTimer.current);
    writeTimer.current = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      } catch {
        // ignore (private mode etc.)
      }
    }, 150);
    return () => {
      if (writeTimer.current !== null) window.clearTimeout(writeTimer.current);
    };
  }, [progress]);

  const setPhase = useCallback((phase: Phase) => {
    setProgress((p) => ({ ...p, phase }));
  }, []);

  const recordPrincipleDiscovered = useCallback((principleId: string) => {
    setProgress((p) =>
      p.discoveredPrincipleIds.includes(principleId)
        ? p
        : { ...p, discoveredPrincipleIds: [...p.discoveredPrincipleIds, principleId] },
    );
  }, []);

  const recordRoundResult = useCallback(
    (roundId: string, results: GameItemResult[], bestStreak: number, score: number) => {
      setProgress((p) => ({
        ...p,
        roundResults: {
          ...p.roundResults,
          [roundId]: { roundId, results, bestStreak, score },
        },
      }));
    },
    [],
  );

  const setReflection = useCallback((picks: Partial<ReflectionPicks>) => {
    setProgress((p) => ({ ...p, reflection: { ...p.reflection, ...picks } }));
  }, []);

  const completeCourse = useCallback(() => {
    setProgress((p) => ({
      ...p,
      completedAt: new Date().toISOString(),
      phase: { kind: 'achievement' },
    }));
  }, []);

  const reset = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    setProgress(initialProgress);
  }, []);

  const hasResumableProgress =
    progress.phase.kind !== 'landing' && progress.phase.kind !== 'achievement';

  return {
    progress,
    setPhase,
    recordPrincipleDiscovered,
    recordRoundResult,
    setReflection,
    completeCourse,
    reset,
    hasResumableProgress,
  };
}
