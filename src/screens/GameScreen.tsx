import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameShell } from '../components/GameShell';
import { HUD } from '../components/HUD';
import { ZoneTarget } from '../components/ZoneTarget';
import { RoundCoachingPanel } from '../components/RoundCoachingPanel';
import { Button } from '../components/Button';
import { rounds } from '../data/rounds';
import { scenarios } from '../data/scenarios';
import { useSound } from '../hooks/useSound';
import { principles } from '../data/courseContent';
import type {
  Difficulty,
  GameItemResult,
  Round,
  Scenario,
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

const POINTS_CORRECT = 10;
const POINTS_WRONG = -5;
const STREAK_BONUS = 2;

type Phase = 'play' | 'feedback' | 'coaching';
type Pending = { picked: SignalCategory; correct: boolean };

/**
 * Round 1 — Scenario Signal Scanner.
 *
 * Single-column, full-width centred play. No side rails. One main
 * instruction at a time. After each pick: a short feedback label + one
 * coaching sentence — never a long panel.
 */
export function GameScreen({
  roundIndex,
  totalRounds,
  onRoundComplete,
  onAdvance,
  onRestart,
}: Props) {
  const sound = useSound();
  const round: Round = rounds[roundIndex];

  const items = useMemo<Scenario[]>(() => {
    // Resolve in the order defined in rounds.ts so difficulty ramps as authored.
    return round.itemIds
      .map((id) => scenarios.find((s) => s.id === id))
      .filter(Boolean) as Scenario[];
  }, [round.itemIds]);

  const [phase, setPhase] = useState<Phase>('play');
  const [activeIndex, setActiveIndex] = useState(0);
  const [results, setResults] = useState<GameItemResult[]>([]);
  const [pending, setPending] = useState<Pending | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [score, setScore] = useState(0);

  const startedAt = useRef<number>(performance.now());
  useEffect(() => {
    startedAt.current = performance.now();
  }, [activeIndex]);

  const item = items[activeIndex];
  const total = items.length;
  const progressPct = ((activeIndex + (phase === 'feedback' ? 1 : 0)) / total) * 100;

  const classify = useCallback(
    (picked: SignalCategory) => {
      if (phase !== 'play' || !item) return;
      const responseMs = performance.now() - startedAt.current;
      const correct = picked === item.category;
      sound.play(correct ? 'strong' : 'risky');
      setPending({ picked, correct });
      setResults((prev) => [
        ...prev,
        { itemId: item.id, picked, correct, responseMs },
      ]);
      const nextStreak = correct ? streak + 1 : 0;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      const delta = correct ? POINTS_CORRECT + nextStreak * STREAK_BONUS : POINTS_WRONG;
      setScore((s) => s + delta);
      setPhase('feedback');
    },
    [phase, item, streak, sound],
  );

  // Keyboard: Left/A = Stop, Right/D = Do more of (per the brief)
  useEffect(() => {
    if (phase !== 'play') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        classify('stop');
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        classify('doMoreOf');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [classify, phase]);

  // Advance after feedback
  useEffect(() => {
    if (phase !== 'feedback') return;
    const t = window.setTimeout(() => {
      if (activeIndex < total - 1) {
        setActiveIndex((i) => i + 1);
        setPending(null);
        setPhase('play');
      } else {
        sound.play('complete');
        setPhase('coaching');
      }
    }, 1100);
    return () => window.clearTimeout(t);
  }, [phase, activeIndex, total, sound]);

  // Persist
  useEffect(() => {
    if (phase === 'coaching') {
      // Adapt scenario results into GameItemResult shape (scenario id is the itemId).
      onRoundComplete(round.id, results, bestStreak, score);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === 'coaching') {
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
            results={results}
            bestStreak={bestStreak}
            isFinalRound={roundIndex === totalRounds - 1}
            onContinue={onAdvance}
          />
        }
      />
    );
  }

  return (
    <GameShell
      maxWidth="3xl"
      header={
        <HUD
          phaseLabel={`Round ${roundIndex + 1} of ${totalRounds} — ${round.title}`}
          context={round.description}
          onRestart={onRestart}
        />
      }
      center={
        <div className="mx-auto w-full max-w-3xl space-y-6">
          {/* Top stats — score · streak · progress */}
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Score" value={score} accent="text-white" />
            <Stat
              label="Streak"
              value={streak}
              accent={streak > 0 ? 'text-brand-coral' : 'text-slate-300'}
            />
            <div className="rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur-xl">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <span>Round</span>
                <span className="tabular-nums">
                  {Math.min(activeIndex + 1, total)} / {total}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-brand-electric via-brand-magenta to-brand-coral"
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ type: 'spring', stiffness: 130, damping: 22 }}
                />
              </div>
            </div>
          </div>

          {/* The scene */}
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-950/65 p-6 backdrop-blur-xl shadow-2xl sm:p-8 lg:p-10">
            <AnimatePresence mode="wait">
              {item && (
                <motion.div
                  key={`${round.id}-${activeIndex}-${phase}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    x:
                      phase === 'feedback' && pending
                        ? pending.picked === 'doMoreOf'
                          ? 160
                          : -160
                        : 0,
                    transition: { duration: 0.4 },
                  }}
                  transition={{ type: 'spring', stiffness: 130, damping: 18 }}
                >
                  <SceneView item={item} pending={pending} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* +/- chip in corner */}
            <AnimatePresence>
              {phase === 'feedback' && pending && (
                <motion.div
                  key="flash"
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`pointer-events-none absolute right-5 top-5 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur ${
                    pending.correct
                      ? 'border-emerald-300/60 bg-emerald-500/20 text-emerald-100'
                      : 'border-rose-300/60 bg-rose-500/20 text-rose-100'
                  }`}
                >
                  <span>{pending.correct ? 'Strong signal' : 'Risk building'}</span>
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] tabular-nums">
                    {pending.correct
                      ? `+${POINTS_CORRECT + streak * STREAK_BONUS}`
                      : `${POINTS_WRONG}`}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action zones — left = Stop, right = Do more of (per brief) */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <ZoneTarget
              category="stop"
              shortcutHint="A or ←"
              onActivate={() => classify('stop')}
              disabled={phase !== 'play'}
            />
            <ZoneTarget
              category="doMoreOf"
              shortcutHint="D or →"
              onActivate={() => classify('doMoreOf')}
              disabled={phase !== 'play'}
            />
          </div>

          {/* End round early */}
          <div className="flex items-center justify-end">
            <Button
              variant="ghost"
              onClick={() => {
                sound.play('complete');
                setPhase('coaching');
              }}
            >
              End round early
            </Button>
          </div>
        </div>
      }
    />
  );
}

function SceneView({
  item,
  pending,
}: {
  item: Scenario;
  pending: Pending | null;
}) {
  const principle = principles.find((p) => p.id === item.principleId);
  return (
    <div>
      <div className="mb-5 flex items-center gap-3 text-xs uppercase tracking-widest text-slate-400">
        <span>Scene</span>
        <span className="text-white/30">·</span>
        <DifficultyChip difficulty={item.difficulty} />
        {principle && (
          <span className="ml-auto font-mono text-[11px]">
            {principle.glyph} · {principle.title.replace(/\.$/, '')}
          </span>
        )}
      </div>
      <p className="text-2xl font-semibold leading-snug text-white sm:text-[26px] lg:text-3xl">
        {item.text}
      </p>
      <p
        aria-live="polite"
        className={`mt-5 min-h-[28px] text-sm font-medium leading-relaxed sm:text-base ${
          pending
            ? pending.correct
              ? 'text-emerald-200'
              : 'text-rose-200'
            : 'text-slate-400'
        }`}
      >
        {pending
          ? item.feedback
          : 'Decide what this behaviour deserves. Boost it as Do more of if it builds momentum, or clear it as Stop if it creates drag, delay, or risk.'}
      </p>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur-xl">
      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </div>
      <div className={`text-2xl font-extrabold tabular-nums ${accent}`}>
        {value}
      </div>
    </div>
  );
}

function DifficultyChip({ difficulty }: { difficulty: Difficulty }) {
  const map: Record<Difficulty, string> = {
    easy: 'Simple',
    medium: 'Moderate',
    hard: 'Nuanced',
  };
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-300">
      <span className="h-1.5 w-1.5 rounded-full bg-brand-coral" aria-hidden />
      {map[difficulty]}
    </span>
  );
}
