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
import type { GameItem, GameItemResult, Round, SignalCategory } from '../types/course';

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
const SPAWN_INTERVAL_MS = 1800;
const MAX_ON_SCREEN = 3;

/** A bubble currently on screen. */
type Active = {
  /** Unique id (gameItem id is enough since we never spawn duplicates). */
  itemId: string;
  /** Lane 0..1 inside the play area. */
  lane: number;
  /** ms when the bubble entered the play area. */
  spawnedAt: number;
  resolution?: 'strong' | 'risk' | 'missed';
};

export function SignalBurstScreen({
  roundIndex,
  totalRounds,
  onRoundComplete,
  onAdvance,
  onRestart,
}: Props) {
  const sound = useSound();
  const round: Round = rounds[roundIndex];
  const driftMs = (round.driftSeconds ?? 12) * 1000;

  // Pool of items for this round, shuffled once.
  const pool = useMemo<GameItem[]>(() => {
    const list = round.itemIds
      .map((id) => getGameItem(id))
      .filter(Boolean) as GameItem[];
    return shuffle(list);
  }, [round.itemIds]);

  const [coaching, setCoaching] = useState(false);
  const [actives, setActives] = useState<Active[]>([]);
  const [resolved, setResolved] = useState<GameItemResult[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [now, setNow] = useState(() => performance.now());
  const [lastFlash, setLastFlash] = useState<{
    label: string;
    tone: 'strong' | 'risk' | 'missed';
    delta: number;
  } | null>(null);

  const spawnIndexRef = useRef(0);
  const lastSpawnAtRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const playAreaRef = useRef<HTMLDivElement | null>(null);

  // Game loop: tick clock + spawn + auto-miss.
  useEffect(() => {
    if (coaching) return;
    let mounted = true;
    const loop = () => {
      const t = performance.now();
      if (!mounted) return;
      setNow(t);

      // Spawn next bubble if we have room
      if (
        spawnIndexRef.current < pool.length &&
        t - lastSpawnAtRef.current >= SPAWN_INTERVAL_MS &&
        actives.length < MAX_ON_SCREEN
      ) {
        const item = pool[spawnIndexRef.current];
        spawnIndexRef.current += 1;
        lastSpawnAtRef.current = t;
        const lane = pickLane(actives);
        setActives((prev) => [
          ...prev,
          { itemId: item.id, lane, spawnedAt: t },
        ]);
      }

      // Auto-miss bubbles that drift past the left edge
      setActives((prev) => {
        let changed = false;
        const next: Active[] = [];
        prev.forEach((a) => {
          const elapsed = t - a.spawnedAt;
          if (!a.resolution && elapsed >= driftMs) {
            // Miss
            changed = true;
            sound.play('missed');
            setStreak(0);
            setLastFlash({ label: 'Missed signal', tone: 'missed', delta: 0 });
            setResolved((r) => [
              ...r,
              { itemId: a.itemId, picked: null, correct: false, responseMs: null },
            ]);
            // Keep momentarily for the fade-out animation, then drop
            window.setTimeout(() => {
              setActives((cur) => cur.filter((c) => c.itemId !== a.itemId));
            }, 350);
            next.push({ ...a, resolution: 'missed' });
          } else {
            next.push(a);
          }
        });
        return changed ? next : prev;
      });

      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      mounted = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coaching, actives.length, driftMs, pool]);

  // Detect end of round: pool exhausted and no live bubbles.
  useEffect(() => {
    if (coaching) return;
    if (
      spawnIndexRef.current >= pool.length &&
      actives.every((a) => a.resolution)
    ) {
      const allDone = resolved.length >= pool.length;
      if (allDone) {
        sound.play('complete');
        setCoaching(true);
      }
    }
  }, [actives, resolved, pool.length, coaching, sound]);

  // Persist round results when entering coaching.
  useEffect(() => {
    if (coaching) {
      onRoundComplete(round.id, resolved, bestStreak, score);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coaching]);

  // Identify the focused bubble = oldest unresolved
  const focusedItemId: string | null = useMemo(() => {
    const live = actives.filter((a) => !a.resolution);
    if (live.length === 0) return null;
    // Oldest = smallest spawnedAt
    const oldest = live.reduce((a, b) => (a.spawnedAt < b.spawnedAt ? a : b));
    return oldest.itemId;
  }, [actives]);

  // Classification handler
  const classify = useCallback(
    (itemId: string, picked: SignalCategory) => {
      setActives((prev) => {
        const idx = prev.findIndex((a) => a.itemId === itemId && !a.resolution);
        if (idx === -1) return prev;
        const a = prev[idx];
        const item = getGameItem(itemId);
        if (!item) return prev;
        const correct = picked === item.category;
        const tone: 'strong' | 'risk' = correct ? 'strong' : 'risk';
        const responseMs = performance.now() - a.spawnedAt;
        sound.play(correct ? 'strong' : 'risky');
        const nextStreak = correct ? streak + 1 : 0;
        setStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        const delta = correct ? POINTS_CORRECT + nextStreak * STREAK_BONUS : POINTS_WRONG;
        setScore((s) => s + delta);
        setLastFlash({
          label: correct ? 'Strong signal' : 'Risk building',
          tone,
          delta,
        });
        setResolved((r) => [
          ...r,
          { itemId, picked, correct, responseMs },
        ]);
        const updated = [...prev];
        updated[idx] = { ...a, resolution: tone };
        // Schedule cleanup
        window.setTimeout(() => {
          setActives((cur) => cur.filter((c) => c.itemId !== itemId));
        }, 500);
        return updated;
      });
    },
    [sound, streak],
  );

  // Keyboard: ←/→ classify the focused bubble
  useEffect(() => {
    if (coaching) return;
    const onKey = (e: KeyboardEvent) => {
      if (!focusedItemId) return;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        classify(focusedItemId, 'doMoreOf');
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        classify(focusedItemId, 'stop');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusedItemId, classify, coaching]);

  // Bubble click → classify focused bubble
  const onBubbleClick = (itemId: string) => {
    // Prefer focused, but tapping a non-focused bubble focuses + classifies via the next step.
    // Simpler UX: clicking any bubble routes nothing; the user must hit a zone or use a key.
    // Easiest mobile-friendly behaviour: clicking a bubble FOCUSES it (so user can then tap a zone).
    // Implementation: re-set spawnedAt to make it the oldest, which makes it focused.
    setActives((prev) =>
      prev.map((a) =>
        a.itemId === itemId && !a.resolution
          ? { ...a, spawnedAt: a.spawnedAt - 1_000_000 }
          : a,
      ),
    );
    sound.play('click');
  };

  const onZone = (cat: SignalCategory) => {
    if (focusedItemId) classify(focusedItemId, cat);
  };

  // Skip to coaching (if user wants out)
  const endEarly = () => {
    if (!coaching) {
      // Mark any remaining unspawned + live as missed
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
      setCoaching(true);
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────
  if (coaching) {
    return (
      <GameShell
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
  const bubbleSize = 144;

  return (
    <GameShell
      header={
        <HUD
          phaseLabel={`Round ${roundIndex + 1} of ${totalRounds} — ${round.title}`}
          context={`${completed} / ${total} signals · streak ${streak}`}
          onRestart={onRestart}
        />
      }
      center={
        <div className="space-y-4">
          {/* Compact stat strip */}
          <StatStrip
            score={score}
            streak={streak}
            bestStreak={bestStreak}
            progressPct={progressPct}
            completed={completed}
            total={total}
            flash={lastFlash}
          />

          {/* Play area */}
          <div
            ref={playAreaRef}
            className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10 bg-slate-950/45 backdrop-blur-xl shadow-2xl sm:h-[480px]"
            aria-label="Signal Burst play area"
          >
            <DriftRail />
            <AnimatePresence>
              {actives.map((a) => {
                const item = getGameItem(a.itemId);
                if (!item) return null;
                const elapsed = now - a.spawnedAt;
                const progress = Math.min(1, Math.max(0, elapsed / driftMs));
                return (
                  <Bubble
                    key={a.itemId}
                    item={item}
                    progress={progress}
                    lane={a.lane}
                    size={bubbleSize}
                    focused={a.itemId === focusedItemId && !a.resolution}
                    resolution={a.resolution ?? null}
                    onClick={() => onBubbleClick(a.itemId)}
                  />
                );
              })}
            </AnimatePresence>

            {/* Empty-state hint */}
            {actives.length === 0 && completed === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-center">
                <p className="px-6 text-sm text-slate-300 sm:text-base">
                  Bubbles incoming. Use ← for Do more of, → for Stop.
                </p>
              </div>
            )}
          </div>

          {/* Zones */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <ZoneTarget
              category="doMoreOf"
              shortcutHint="← or A"
              onActivate={() => onZone('doMoreOf')}
              disabled={!focusedItemId}
            />
            <ZoneTarget
              category="stop"
              shortcutHint="→ or D"
              onActivate={() => onZone('stop')}
              disabled={!focusedItemId}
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

// ─── Helpers ─────────────────────────────────────────────────────────────

function StatStrip({
  score,
  streak,
  bestStreak,
  progressPct,
  completed,
  total,
  flash,
}: {
  score: number;
  streak: number;
  bestStreak: number;
  progressPct: number;
  completed: number;
  total: number;
  flash: { label: string; tone: 'strong' | 'risk' | 'missed'; delta: number } | null;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      <Pill label="Score" value={String(score)} accent="text-white" />
      <Pill label="Streak" value={String(streak)} accent="text-brand-coral" sub={bestStreak ? `Best ${bestStreak}` : undefined} />
      <div className="col-span-2 sm:col-span-2">
        <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-3 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Round
            </div>
            <div className="text-xs tabular-nums text-slate-300">
              {completed} / {total}
            </div>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-electric via-brand-magenta to-brand-coral transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
      <div className="col-span-2 sm:col-span-2 lg:col-span-2">
        <div
          aria-live="polite"
          className="flex h-full items-center rounded-2xl border border-white/10 bg-slate-950/55 px-3 py-2 backdrop-blur-xl"
        >
          {flash ? (
            <div className="flex items-center gap-2">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  flash.tone === 'strong'
                    ? 'bg-emerald-400'
                    : flash.tone === 'risk'
                      ? 'bg-rose-400'
                      : 'bg-amber-400'
                }`}
                aria-hidden
              />
              <span className="text-xs font-semibold text-white">{flash.label}</span>
              <span
                className={`ml-auto text-xs font-bold tabular-nums ${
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
            <span className="text-xs italic text-slate-500">Awaiting first signal</span>
          )}
        </div>
      </div>
    </div>
  );
}

function Pill({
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
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-3 backdrop-blur-xl">
      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </div>
      <div className={`mt-0.5 text-xl font-extrabold tabular-nums ${accent}`}>
        {value}
      </div>
      {sub && <div className="text-[10px] tracking-widest text-slate-500">{sub}</div>}
    </div>
  );
}

function DriftRail() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-brand-coral/15 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-brand-electric/10 to-transparent"
      />
    </>
  );
}

/** Pick a vertical lane that is reasonably distant from existing live bubbles. */
function pickLane(actives: Active[]): number {
  const live = actives.filter((a) => !a.resolution);
  // 3 lanes spaced evenly. Pick the lane farthest from any current bubble's lane.
  const lanes = [0.25, 0.5, 0.75];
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
