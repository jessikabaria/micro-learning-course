import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { GameShell } from '../components/GameShell';
import { HUD } from '../components/HUD';
import { Bubble } from '../components/Bubble';
import { ZoneTarget } from '../components/ZoneTarget';
import { RoundCoachingPanel } from '../components/RoundCoachingPanel';
import { Button } from '../components/Button';
import { rounds } from '../data/rounds';
import { getGameItem } from '../data/gameItems';
import { useSound } from '../hooks/useSound';
import type {
  GameItem,
  GameItemResult,
  Round,
  SignalCategory,
} from '../types/course';

type Props = {
  roundIndex: number;
  totalRounds: number;
  onRoundComplete: (
    roundId: string,
    results: GameItemResult[],
    bestStreak: number,
    score: number,
  ) => void;
  onAdvance: () => void;
  onRestart: () => void;
};

const POINTS_CORRECT = 12;
const POINTS_WRONG = -5;
const STREAK_BONUS = 2;
const SPAWN_INTERVAL_MS = 2400;
const FIRST_SPAWN_DELAY_MS = 250;
const MAX_ON_SCREEN = 3;
const BUBBLE_SIZE = 168;
const RESOLUTION_DELAY_MS = 450;

type Active = {
  itemId: string;
  lane: number;
  spawnedAt: number;
  resolution?: 'strong' | 'risk' | 'missed';
};

type Flash = {
  label: 'Strong signal' | 'Risk building' | 'Missed signal';
  tone: 'strong' | 'risk' | 'missed';
  delta: number;
  feedback?: string;
};

/**
 * Round 2 — Signal Burst.
 *
 * Architecture:
 *   - Spawn loop: setInterval at SPAWN_INTERVAL_MS while items remain & live<3.
 *   - Each bubble owns a per-spawn `setTimeout` for auto-miss (cleared on classify).
 *   - Drift: pure framer-motion linear `x` animation, no per-frame React churn.
 *   - Focus: a separate `focusedId` state. Clicking a bubble sets it directly —
 *     no `spawnedAt` mutation (which previously caused instant auto-miss).
 */
export function SignalBurstScreen({
  roundIndex,
  totalRounds,
  onRoundComplete,
  onAdvance,
  onRestart,
}: Props) {
  const sound = useSound();
  const round: Round = rounds[roundIndex];
  const driftSeconds = round.driftSeconds ?? 16;
  const driftMs = driftSeconds * 1000;

  const pool = useMemo<GameItem[]>(() => {
    const list = round.itemIds
      .map((id) => getGameItem(id))
      .filter(Boolean) as GameItem[];
    return shuffle(list);
  }, [round.itemIds]);

  const [coaching, setCoaching] = useState(false);
  const [actives, setActives] = useState<Active[]>([]);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [resolved, setResolved] = useState<GameItemResult[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [flash, setFlash] = useState<Flash | null>(null);
  const [areaWidth, setAreaWidth] = useState(800);

  // Refs for cross-effect bookkeeping
  const spawnIndexRef = useRef(0);
  const missTimersRef = useRef<Map<string, number>>(new Map());
  const removeTimersRef = useRef<Map<string, number>>(new Map());
  const playAreaRef = useRef<HTMLDivElement | null>(null);

  // Refs for the latest values used in stable callbacks
  const streakRef = useRef(0);
  useEffect(() => {
    streakRef.current = streak;
  }, [streak]);
  const coachingRef = useRef(false);
  useEffect(() => {
    coachingRef.current = coaching;
  }, [coaching]);

  // ─── Measure play area for bubble entry x ─────────────────────────────
  useEffect(() => {
    const el = playAreaRef.current;
    if (!el) return;
    const update = () => setAreaWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ─── Effective focus = manual focus, else fall back to oldest live ────
  const effectiveFocusId = useMemo<string | null>(() => {
    const live = actives.filter((a) => !a.resolution);
    if (live.length === 0) return null;
    if (focusedId && live.some((a) => a.itemId === focusedId)) return focusedId;
    return live.reduce((a, b) => (a.spawnedAt < b.spawnedAt ? a : b)).itemId;
  }, [actives, focusedId]);

  // Keep ref in sync for stable callbacks
  const focusRef = useRef<string | null>(null);
  useEffect(() => {
    focusRef.current = effectiveFocusId;
  }, [effectiveFocusId]);

  // ─── Cleanup helpers ──────────────────────────────────────────────────
  const clearMissTimer = (itemId: string) => {
    const id = missTimersRef.current.get(itemId);
    if (id !== undefined) {
      window.clearTimeout(id);
      missTimersRef.current.delete(itemId);
    }
  };

  const scheduleRemoval = (itemId: string) => {
    const id = window.setTimeout(() => {
      setActives((prev) => prev.filter((a) => a.itemId !== itemId));
      removeTimersRef.current.delete(itemId);
    }, RESOLUTION_DELAY_MS);
    removeTimersRef.current.set(itemId, id);
  };

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      missTimersRef.current.forEach((id) => window.clearTimeout(id));
      removeTimersRef.current.forEach((id) => window.clearTimeout(id));
      missTimersRef.current.clear();
      removeTimersRef.current.clear();
    };
  }, []);

  // ─── Auto-miss handler (declared before spawn so spawn closure can call it) ─
  const autoMiss = useCallback(
    (itemId: string) => {
      missTimersRef.current.delete(itemId);
      if (coachingRef.current) return;
      setActives((prev) => {
        const target = prev.find((a) => a.itemId === itemId);
        if (!target || target.resolution) return prev;
        return prev.map((a) =>
          a.itemId === itemId ? { ...a, resolution: 'missed' as const } : a,
        );
      });
      sound.play('missed');
      setStreak(0);
      setFlash({ label: 'Missed signal', tone: 'missed', delta: 0 });
      setResolved((prev) => [
        ...prev,
        { itemId, picked: null, correct: false, responseMs: null },
      ]);
      scheduleRemoval(itemId);
    },
    [sound],
  );

  // ─── Spawner ──────────────────────────────────────────────────────────
  const spawnNext = useCallback(() => {
    if (coachingRef.current) return false;
    if (spawnIndexRef.current >= pool.length) return false;

    let didSpawn = false;
    setActives((prev) => {
      const live = prev.filter((a) => !a.resolution);
      if (live.length >= MAX_ON_SCREEN) return prev;
      const item = pool[spawnIndexRef.current];
      spawnIndexRef.current += 1;
      didSpawn = true;
      const lane = pickLane(prev);
      // Schedule auto-miss
      const tid = window.setTimeout(() => autoMiss(item.id), driftMs);
      missTimersRef.current.set(item.id, tid);
      return [...prev, { itemId: item.id, lane, spawnedAt: performance.now() }];
    });
    return didSpawn;
  }, [pool, driftMs, autoMiss]);

  // Run the spawner on a steady interval
  useEffect(() => {
    if (coaching) return;
    // First spawn shortly after mount so the play area has finished measuring
    const first = window.setTimeout(spawnNext, FIRST_SPAWN_DELAY_MS);
    const id = window.setInterval(() => {
      if (spawnIndexRef.current >= pool.length) {
        window.clearInterval(id);
        return;
      }
      spawnNext();
    }, SPAWN_INTERVAL_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [coaching, pool, spawnNext]);

  // ─── Round end detection ──────────────────────────────────────────────
  useEffect(() => {
    if (coaching) return;
    if (
      spawnIndexRef.current >= pool.length &&
      actives.length === 0 &&
      resolved.length >= pool.length
    ) {
      sound.play('complete');
      setCoaching(true);
    }
  }, [actives, resolved, pool.length, coaching, sound]);

  // ─── Persist round result on coaching ─────────────────────────────────
  useEffect(() => {
    if (coaching) {
      onRoundComplete(round.id, resolved, bestStreak, score);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coaching]);

  // ─── Classify focused bubble ──────────────────────────────────────────
  const classify = useCallback(
    (itemId: string, picked: SignalCategory) => {
      const item = getGameItem(itemId);
      if (!item) return;
      // Cancel auto-miss
      clearMissTimer(itemId);
      let alreadyResolved = false;
      setActives((prev) => {
        const target = prev.find((a) => a.itemId === itemId);
        if (!target || target.resolution) {
          alreadyResolved = true;
          return prev;
        }
        return prev.map((a) =>
          a.itemId === itemId
            ? { ...a, resolution: picked === item.category ? 'strong' : 'risk' }
            : a,
        );
      });
      if (alreadyResolved) return;

      const correct = picked === item.category;
      sound.play(correct ? 'strong' : 'risky');
      const nextStreak = correct ? streakRef.current + 1 : 0;
      streakRef.current = nextStreak;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      const delta = correct ? POINTS_CORRECT + nextStreak * STREAK_BONUS : POINTS_WRONG;
      setScore((s) => s + delta);
      setFlash({
        label: correct ? 'Strong signal' : 'Risk building',
        tone: correct ? 'strong' : 'risk',
        delta,
        feedback: item.feedback,
      });
      setResolved((prev) => [
        ...prev,
        { itemId, picked, correct, responseMs: null },
      ]);
      // Clear focus if the cleared bubble was focused
      if (focusedId === itemId) setFocusedId(null);
      scheduleRemoval(itemId);
    },
    [focusedId, sound],
  );

  // ─── Keyboard: A/← Stop, D/→ Do more of (against current focus) ───────
  useEffect(() => {
    if (coaching) return;
    const onKey = (e: KeyboardEvent) => {
      const id = focusRef.current;
      if (!id) return;
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' || k === 'a') {
        e.preventDefault();
        classify(id, 'stop');
      } else if (e.key === 'ArrowRight' || k === 'd') {
        e.preventDefault();
        classify(id, 'doMoreOf');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [coaching, classify]);

  const onBubbleClick = (itemId: string) => {
    sound.play('click');
    setFocusedId(itemId);
  };

  const onZone = (cat: SignalCategory) => {
    const id = effectiveFocusId;
    if (id) classify(id, cat);
  };

  const endEarly = () => {
    if (coaching) return;
    // Mark unspawned + live unresolved as missed
    const remaining = pool.slice(spawnIndexRef.current);
    const liveUnresolved = actives.filter((a) => !a.resolution);
    setResolved((r) => [
      ...r,
      ...remaining.map((it) => ({
        itemId: it.id,
        picked: null,
        correct: false,
        responseMs: null,
      })),
      ...liveUnresolved.map((a) => ({
        itemId: a.itemId,
        picked: null as SignalCategory | null,
        correct: false,
        responseMs: null,
      })),
    ]);
    // Cancel pending miss timers
    missTimersRef.current.forEach((id) => window.clearTimeout(id));
    missTimersRef.current.clear();
    setCoaching(true);
  };

  if (coaching) {
    return (
      <GameShell
        maxWidth="2xl"
        header={
          <HUD
            phaseLabel={`Round ${roundIndex + 1} of ${totalRounds} — ${round.title}`}
            context="Coaching"
            onRestart={onRestart}
          />
        }
        center={
          <RoundCoachingPanel
            round={round}
            results={resolved}
            bestStreak={bestStreak}
            isFinalRound={roundIndex === totalRounds - 1}
            onContinue={onAdvance}
          />
        }
      />
    );
  }

  const total = pool.length;
  const completed = resolved.length;
  const progressPct = (completed / Math.max(1, total)) * 100;

  return (
    <GameShell
      maxWidth="3xl"
      header={
        <HUD
          phaseLabel={`Round ${roundIndex + 1} of ${totalRounds} — ${round.title}`}
          context={`Bubble ${Math.min(completed + 1, total)} of ${total} · streak ${streak}`}
          onRestart={onRestart}
        />
      }
      center={
        <div className="mx-auto w-full max-w-3xl space-y-5">
          {/* Stat strip */}
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Score" value={String(score)} accent="text-white" />
            <Stat
              label="Streak"
              value={String(streak)}
              accent={streak > 0 ? 'text-brand-coral' : 'text-slate-300'}
              sub={bestStreak ? `Best ${bestStreak}` : undefined}
            />
            <RoundProgress completed={completed} total={total} pct={progressPct} />
          </div>

          {/* Instructions */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-sm leading-relaxed text-slate-200 backdrop-blur-xl sm:text-base">
            <span className="font-semibold text-white">Bubbles drift in.</span>{' '}
            Tap a bubble to focus it, then route the focused one. Boost it as{' '}
            <span className="font-semibold text-emerald-200">Do more of</span>{' '}
            if it builds momentum, or clear it as{' '}
            <span className="font-semibold text-rose-200">Stop</span>{' '}
            if it creates drag, delay, or risk.
          </div>

          {/* Play area */}
          <div
            ref={playAreaRef}
            className="relative h-[440px] w-full overflow-hidden rounded-3xl border border-white/10 bg-slate-950/45 shadow-2xl backdrop-blur-xl sm:h-[500px]"
            aria-label="Signal Burst play area"
          >
            <DriftRail />
            <AnimatePresence>
              {actives.map((a) => {
                const item = getGameItem(a.itemId);
                if (!item) return null;
                return (
                  <Bubble
                    key={a.itemId}
                    item={item}
                    areaWidth={areaWidth}
                    lane={a.lane}
                    driftSeconds={driftSeconds}
                    size={BUBBLE_SIZE}
                    focused={a.itemId === effectiveFocusId && !a.resolution}
                    resolution={a.resolution ?? null}
                    onClick={() => onBubbleClick(a.itemId)}
                  />
                );
              })}
            </AnimatePresence>

            {actives.length === 0 && completed === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-center">
                <p className="px-6 text-base text-slate-300 sm:text-lg">
                  Bubbles incoming…
                </p>
              </div>
            )}
          </div>

          {/* Inline feedback */}
          <div
            aria-live="polite"
            className="min-h-[44px] rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-2.5 backdrop-blur-xl"
          >
            {flash ? (
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${
                    flash.tone === 'strong'
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : flash.tone === 'risk'
                        ? 'bg-rose-500/20 text-rose-200'
                        : 'bg-amber-500/20 text-amber-200'
                  }`}
                >
                  {flash.label}
                </span>
                {flash.feedback && (
                  <span className="text-sm text-slate-200">{flash.feedback}</span>
                )}
                <span
                  className={`ml-auto text-sm font-bold tabular-nums ${
                    flash.delta > 0
                      ? 'text-emerald-200'
                      : flash.delta < 0
                        ? 'text-rose-200'
                        : 'text-amber-200'
                  }`}
                >
                  {flash.delta > 0 ? `+${flash.delta}` : flash.delta}
                </span>
              </div>
            ) : (
              <p className="text-sm italic text-slate-500">
                Tap a bubble to focus it, then choose Stop or Do more of.
              </p>
            )}
          </div>

          {/* Zones — left = Stop, right = Do more of */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <ZoneTarget
              category="stop"
              shortcutHint="A or ←"
              onActivate={() => onZone('stop')}
              disabled={!effectiveFocusId}
            />
            <ZoneTarget
              category="doMoreOf"
              shortcutHint="D or →"
              onActivate={() => onZone('doMoreOf')}
              disabled={!effectiveFocusId}
            />
          </div>

          <div className="flex items-center justify-end">
            <Button variant="ghost" onClick={endEarly}>
              End round early
            </Button>
          </div>
        </div>
      }
    />
  );
}

function Stat({
  label,
  value,
  accent,
  sub,
}: {
  label: string;
  value: string;
  accent: string;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur-xl">
      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </div>
      <div className={`text-2xl font-extrabold tabular-nums ${accent}`}>
        {value}
      </div>
      {sub && <div className="text-[10px] tracking-widest text-slate-500">{sub}</div>}
    </div>
  );
}

function RoundProgress({
  completed,
  total,
  pct,
}: {
  completed: number;
  total: number;
  pct: number;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur-xl">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Round</span>
        <span className="tabular-nums">
          {completed} / {total}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-electric via-brand-magenta to-brand-coral transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function DriftRail() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-rose-500/15 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-emerald-500/10 to-transparent"
      />
    </>
  );
}

function pickLane(actives: Active[]): number {
  const live = actives.filter((a) => !a.resolution);
  const lanes = [0.22, 0.5, 0.78];
  if (live.length === 0) return 0.5;
  const scored = lanes.map((l) => {
    const minDist = Math.min(...live.map((a) => Math.abs(a.lane - l)));
    return { l, minDist };
  });
  scored.sort((a, b) => b.minDist - a.minDist);
  return scored[0].l;
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
