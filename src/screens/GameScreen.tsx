import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameShell } from '../components/GameShell';
import { HUD } from '../components/HUD';
import { BehaviourCard } from '../components/BehaviourCard';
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

const POINTS_CORRECT = 10;
const POINTS_WRONG = -5;
const STREAK_BONUS = 2;

type Phase = 'play' | 'feedback' | 'coaching';

type Pending = {
  picked: SignalCategory;
  correct: boolean;
};

/**
 * Round 1 — Signal Scanner.
 *
 * Single, centred play column. No side rails. Slim stat strip on top so the
 * card and zones can breathe. Per-card feedback is a single short chip.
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

  const items = useMemo<GameItem[]>(() => {
    const list = round.itemIds
      .map((id) => getGameItem(id))
      .filter(Boolean) as GameItem[];
    return shuffle(list);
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

  // Keyboard
  useEffect(() => {
    if (phase !== 'play') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        classify('doMoreOf');
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        classify('stop');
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
    }, 950);
    return () => window.clearTimeout(t);
  }, [phase, activeIndex, total, sound]);

  // Persist results when entering coaching
  useEffect(() => {
    if (phase === 'coaching') {
      onRoundComplete(round.id, results, bestStreak, score);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const progressPct = ((activeIndex + (phase === 'feedback' ? 1 : 0)) / total) * 100;

  if (phase === 'coaching') {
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
      header={
        <HUD
          phaseLabel={`Round ${roundIndex + 1} of ${totalRounds} — ${round.title}`}
          context={round.description}
          onRestart={onRestart}
        />
      }
      center={
        <div className="mx-auto w-full max-w-3xl space-y-5">
          {/* Slim top strip: score · streak · round progress */}
          <div className="flex items-center gap-3">
            <Stat label="Score" value={score} accent="text-white" />
            <Stat
              label="Streak"
              value={streak}
              accent={streak > 0 ? 'text-brand-coral' : 'text-slate-300'}
            />
            <div className="flex-1">
              <div className="rounded-2xl border border-white/10 bg-slate-950/55 px-3 py-2.5 backdrop-blur-xl">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  <span>Round progress</span>
                  <span className="tabular-nums">
                    {Math.min(activeIndex + 1, total)} / {total}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-brand-electric via-brand-magenta to-brand-coral"
                    initial={false}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ type: 'spring', stiffness: 130, damping: 22 }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card */}
          <div className="relative">
            <AnimatePresence mode="wait">
              {item && (
                <motion.div
                  key={`${round.id}-${activeIndex}-${phase}`}
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{
                    opacity: 0,
                    x:
                      phase === 'feedback' && pending
                        ? pending.picked === 'doMoreOf'
                          ? -160
                          : 160
                        : 0,
                    transition: { duration: 0.35 },
                  }}
                  transition={{ type: 'spring', stiffness: 130, damping: 18 }}
                >
                  <BehaviourCard
                    item={item}
                    resolution={
                      phase === 'feedback' && pending
                        ? pending.correct
                          ? 'strong'
                          : 'risk'
                        : null
                    }
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Verdict chip + score float */}
            <AnimatePresence>
              {phase === 'feedback' && pending && (
                <motion.div
                  key="flash"
                  initial={{ opacity: 0, y: 10, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className={`pointer-events-none absolute right-4 top-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur ${
                    pending.correct
                      ? 'border-emerald-300/60 bg-emerald-500/20 text-emerald-100 shadow-[0_0_30px_-10px_rgba(16,185,129,0.6)]'
                      : 'border-rose-300/60 bg-rose-500/20 text-rose-100 shadow-[0_0_30px_-10px_rgba(244,63,94,0.6)]'
                  }`}
                >
                  <span>{pending.correct ? 'Strong signal' : 'Risk building'}</span>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 tabular-nums text-[10px]">
                    {pending.correct
                      ? `+${POINTS_CORRECT + streak * STREAK_BONUS}`
                      : `${POINTS_WRONG}`}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Zones */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <ZoneTarget
              category="doMoreOf"
              shortcutHint="← or A"
              onActivate={() => classify('doMoreOf')}
              disabled={phase !== 'play'}
            />
            <ZoneTarget
              category="stop"
              shortcutHint="→ or D"
              onActivate={() => classify('stop')}
              disabled={phase !== 'play'}
            />
          </div>

          {/* Inline feedback (one short coaching line under the zones) */}
          <div aria-live="polite" className="min-h-[36px]">
            {phase === 'feedback' && pending && item && (
              <motion.p
                key={`fb-${activeIndex}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className={`text-center text-sm leading-relaxed ${
                  pending.correct ? 'text-emerald-100/90' : 'text-rose-100/90'
                }`}
              >
                {item.feedback}
              </motion.p>
            )}
          </div>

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
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-2.5 backdrop-blur-xl">
      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </div>
      <div className={`text-xl font-extrabold tabular-nums ${accent}`}>{value}</div>
    </div>
  );
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
