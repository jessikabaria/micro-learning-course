import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameShell } from '../components/GameShell';
import { HUD } from '../components/HUD';
import { PrinciplePortal } from '../components/PrinciplePortal';
import { Button } from '../components/Button';
import { RoundCoachingPanel } from '../components/RoundCoachingPanel';
import { rounds } from '../data/rounds';
import { portalSignals } from '../data/portalSignals';
import { principles } from '../data/courseContent';
import { useSound } from '../hooks/useSound';
import type {
  GameItemResult,
  PortalSignal,
  Principle,
  PrincipleId,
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

const POINTS_STRONG = 12;
const POINTS_PARTIAL = 4;
const POINTS_MISS = -3;
const STREAK_BONUS = 2;
const STRONG_AUTOADVANCE_MS = 1700;

type Phase = 'play' | 'feedback' | 'coaching';

type ResolutionLabel =
  | 'Strong signal'
  | 'Useful but incomplete'
  | 'Risk building'
  | 'Missed signal';

type Verdict = 'strong' | 'partial' | 'missed';

type Resolution = {
  pickedPrincipleId: PrincipleId;
  pickedAction: SignalCategory;
  principleCorrect: boolean;
  actionCorrect: boolean;
  verdict: Verdict;
  delta: number;
  label: ResolutionLabel;
};

/**
 * Round 3 — Principle Portals.
 *
 * Two-step decision per signal: pick the principle portal, then Boost or Clear.
 * Feedback panel always shows the learner's read; on partial/wrong it also
 * shows the better read and a one-line "why." Auto-advance only on Strong.
 */
export function PrinciplePortalsScreen({
  roundIndex,
  totalRounds,
  onRoundComplete,
  onAdvance,
  onRestart,
}: Props) {
  const sound = useSound();
  const round: Round = rounds[roundIndex];

  const items = useMemo<PortalSignal[]>(() => {
    return round.itemIds
      .map((id) => portalSignals.find((p) => p.id === id))
      .filter(Boolean) as PortalSignal[];
  }, [round.itemIds]);

  const [phase, setPhase] = useState<Phase>('play');
  const [activeIndex, setActiveIndex] = useState(0);
  const [pickedPrinciple, setPickedPrinciple] = useState<PrincipleId | null>(null);
  const [resolution, setResolution] = useState<Resolution | null>(null);
  const [results, setResults] = useState<GameItemResult[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const item = items[activeIndex];
  const total = items.length;

  // Reset per-card on advance
  useEffect(() => {
    setPickedPrinciple(null);
    setResolution(null);
    setPhase('play');
  }, [activeIndex]);

  const next = useCallback(() => {
    if (activeIndex < total - 1) {
      setActiveIndex((i) => i + 1);
    } else {
      sound.play('complete');
      setPhase('coaching');
    }
  }, [activeIndex, total, sound]);

  const resolve = useCallback(
    (principleId: PrincipleId, action: SignalCategory) => {
      if (phase !== 'play' || !item) return;
      const principleCorrect = principleId === item.correctPrincipleId;
      const actionCorrect = action === item.category;
      const both = principleCorrect && actionCorrect;
      const partial = principleCorrect !== actionCorrect;

      let label: ResolutionLabel;
      let verdict: Verdict;
      if (both) {
        label = 'Strong signal';
        verdict = 'strong';
      } else if (partial) {
        label = 'Useful but incomplete';
        verdict = 'partial';
      } else {
        verdict = 'missed';
        // Both wrong: distinguish "boost when should clear" (risk) vs "clear when should boost" (missed)
        label = action === 'doMoreOf' ? 'Risk building' : 'Missed signal';
      }

      const nextStreak = both ? streak + 1 : 0;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      const delta = both
        ? POINTS_STRONG + nextStreak * STREAK_BONUS
        : partial
          ? POINTS_PARTIAL
          : POINTS_MISS;
      setScore((s) => s + delta);

      sound.play(both ? 'strong' : partial ? 'reasonable' : 'risky');
      setResolution({
        pickedPrincipleId: principleId,
        pickedAction: action,
        principleCorrect,
        actionCorrect,
        verdict,
        delta,
        label,
      });
      setResults((prev) => [
        ...prev,
        {
          itemId: item.id,
          picked: action,
          correct: both,
          responseMs: null,
          verdict,
        },
      ]);
      setPhase('feedback');
    },
    [phase, item, streak, sound],
  );

  // Auto-advance ONLY when the read was strong.
  useEffect(() => {
    if (phase !== 'feedback' || !resolution) return;
    if (resolution.verdict !== 'strong') return;
    const t = window.setTimeout(next, STRONG_AUTOADVANCE_MS);
    return () => window.clearTimeout(t);
  }, [phase, resolution, next]);

  // Persist round result on coaching
  useEffect(() => {
    if (phase === 'coaching') {
      onRoundComplete(round.id, results, bestStreak, score);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'feedback') {
        // Allow Enter / Space to advance from feedback
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          next();
        }
        return;
      }
      if (phase !== 'play') return;
      const k = e.key.toLowerCase();
      if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        const principle = principles[Number(e.key) - 1];
        if (principle) {
          sound.play('click');
          setPickedPrinciple(principle.id);
        }
        return;
      }
      if (k === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (pickedPrinciple) resolve(pickedPrinciple, 'stop');
      } else if (k === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (pickedPrinciple) resolve(pickedPrinciple, 'doMoreOf');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, pickedPrinciple, resolve, sound, next]);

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

  const portalState = (id: PrincipleId): 'idle' | 'selected' | 'correct' | 'wrong' => {
    if (resolution) {
      if (id === item?.correctPrincipleId) return 'correct';
      if (id === resolution.pickedPrincipleId && id !== item?.correctPrincipleId)
        return 'wrong';
      return 'idle';
    }
    return pickedPrinciple === id ? 'selected' : 'idle';
  };

  const stepCopy = !pickedPrinciple
    ? {
        eyebrow: 'Step 1 of 2',
        line: 'Read the behaviour. Tap the principle portal it connects to most strongly.',
      }
    : {
        eyebrow: 'Step 2 of 2',
        line:
          'Now decide what to do with this signal. Boost it if it is a behaviour to do more of, or clear it if it creates drag, risk, or confusion.',
      };

  return (
    <GameShell
      maxWidth="3xl"
      header={
        <HUD
          phaseLabel={`Round ${roundIndex + 1} of ${totalRounds} — ${round.title}`}
          context="Read the principle. Then read the response."
          onRestart={onRestart}
        />
      }
      center={
        <div className="mx-auto w-full max-w-3xl space-y-5">
          {/* Top stats */}
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Score" value={score} accent="text-white" />
            <Stat
              label="Streak"
              value={streak}
              accent={streak > 0 ? 'text-brand-coral' : 'text-slate-300'}
              sub={bestStreak ? `Best ${bestStreak}` : undefined}
            />
            <RoundProgress index={activeIndex} total={total} />
          </div>

          {/* Signal card */}
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-950/65 p-6 backdrop-blur-xl shadow-2xl sm:p-8">
            <AnimatePresence mode="wait">
              {item && (
                <motion.div
                  key={`${item.id}-${phase}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 130, damping: 18 }}
                >
                  <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-slate-400">
                    <span>Signal</span>
                    <span className="text-white/30">·</span>
                    <span>
                      {activeIndex + 1} of {total}
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-semibold leading-snug text-white sm:text-[26px] lg:text-3xl">
                    {item.text}
                  </p>

                  {!resolution ? (
                    <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <div className="text-[10px] font-bold uppercase tracking-widest text-brand-coral">
                        {stepCopy.eyebrow}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-100 sm:text-base">
                        {stepCopy.line}
                      </p>
                    </div>
                  ) : (
                    <FeedbackPanel
                      resolution={resolution}
                      item={item}
                      onNext={next}
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Score chip */}
            <AnimatePresence>
              {resolution && (
                <motion.div
                  key="chip"
                  initial={{ opacity: 0, y: 10, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`pointer-events-none absolute right-5 top-5 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur ${
                    resolution.delta > 0
                      ? 'border-emerald-300/60 bg-emerald-500/20 text-emerald-100'
                      : resolution.delta === 0
                        ? 'border-sky-300/60 bg-sky-500/20 text-sky-100'
                        : 'border-rose-300/60 bg-rose-500/20 text-rose-100'
                  }`}
                >
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] tabular-nums">
                    {resolution.delta >= 0 ? `+${resolution.delta}` : resolution.delta}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Portals — 2×2 always so full names fit */}
          <div>
            <SectionLabel>Principle portals</SectionLabel>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {principles.map((p, i) => (
                <PrinciplePortal
                  key={p.id}
                  principle={p}
                  index={i}
                  state={portalState(p.id)}
                  onClick={() => {
                    if (phase !== 'play') return;
                    sound.play('click');
                    setPickedPrinciple(p.id);
                  }}
                  disabled={phase !== 'play'}
                />
              ))}
            </div>
          </div>

          {/* Action zones */}
          <div>
            <SectionLabel>Action</SectionLabel>
            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              <ActionTile
                tone="stop"
                label="Clear"
                sub="Stop"
                shortcut="A or ←"
                disabled={phase !== 'play' || !pickedPrinciple}
                onClick={() => pickedPrinciple && resolve(pickedPrinciple, 'stop')}
              />
              <ActionTile
                tone="boost"
                label="Boost"
                sub="Do more of"
                shortcut="D or →"
                disabled={phase !== 'play' || !pickedPrinciple}
                onClick={() => pickedPrinciple && resolve(pickedPrinciple, 'doMoreOf')}
              />
            </div>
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

// ─── Feedback ────────────────────────────────────────────────────────────

function FeedbackPanel({
  resolution,
  item,
  onNext,
}: {
  resolution: Resolution;
  item: PortalSignal;
  onNext: () => void;
}) {
  const correctPrinciple = principles.find(
    (p) => p.id === item.correctPrincipleId,
  );
  const pickedPrinciple = principles.find(
    (p) => p.id === resolution.pickedPrincipleId,
  );

  const isStrong = resolution.verdict === 'strong';
  const tone =
    resolution.label === 'Strong signal'
      ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
      : resolution.label === 'Useful but incomplete'
        ? 'border-sky-400/40 bg-sky-500/10 text-sky-100'
        : resolution.label === 'Risk building'
          ? 'border-amber-400/40 bg-amber-500/10 text-amber-100'
          : 'border-rose-400/40 bg-rose-500/10 text-rose-100';

  const subline = subLineFor(resolution);

  return (
    <div
      aria-live="polite"
      className={`mt-5 rounded-2xl border px-4 py-4 ${tone}`}
    >
      {/* Header label + subline */}
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-[10px] font-bold uppercase tracking-widest opacity-90">
          {resolution.label}
        </span>
        {subline && (
          <span className="text-sm leading-snug text-white/95 sm:text-[15px]">
            {subline}
          </span>
        )}
      </div>

      {/* For Strong: just show the why, then auto-advance */}
      {isStrong ? (
        <p className="mt-2 text-sm leading-relaxed text-white sm:text-base">
          {item.why}
        </p>
      ) : (
        <>
          {/* Your read vs Better read */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <ReadTile
              heading="Your read"
              tone="picked"
              principle={pickedPrinciple}
              principleCorrect={resolution.principleCorrect}
              action={resolution.pickedAction}
              actionCorrect={resolution.actionCorrect}
            />
            <ReadTile
              heading="Better read"
              tone="correct"
              principle={correctPrinciple}
              principleCorrect
              action={item.category}
              actionCorrect
            />
          </div>

          {/* Why */}
          <div className="mt-3 rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-widest text-brand-coral">
              Why
            </div>
            <p className="mt-0.5 text-sm leading-relaxed text-white sm:text-[15px]">
              {item.why}
            </p>
          </div>
        </>
      )}

      {/* Next */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-[11px] uppercase tracking-widest text-white/60">
          {isStrong ? 'Auto-advancing…' : 'Read it, then continue'}
        </p>
        <Button onClick={onNext} variant={isStrong ? 'secondary' : 'primary'}>
          Next signal
        </Button>
      </div>
    </div>
  );
}

function subLineFor(r: Resolution): string {
  if (r.verdict === 'strong') {
    return 'You matched both the principle and the response.';
  }
  if (r.verdict === 'partial') {
    if (r.actionCorrect && !r.principleCorrect) {
      return 'You chose the right action, but the stronger principle link is below.';
    }
    if (r.principleCorrect && !r.actionCorrect) {
      return 'You picked the right principle, but the response should have been the other side.';
    }
  }
  // missed (both wrong)
  return r.label === 'Risk building'
    ? 'Boosting this signal would build risk over time.'
    : 'A stronger response is below.';
}

function ReadTile({
  heading,
  tone,
  principle,
  principleCorrect,
  action,
  actionCorrect,
}: {
  heading: string;
  tone: 'picked' | 'correct';
  principle: Principle | undefined;
  principleCorrect: boolean;
  action: SignalCategory;
  actionCorrect: boolean;
}) {
  const containerCls =
    tone === 'correct'
      ? 'border-emerald-400/40 bg-emerald-500/10'
      : 'border-white/15 bg-slate-950/40';

  return (
    <div className={`rounded-xl border ${containerCls} p-3`}>
      <div className="text-[10px] font-bold uppercase tracking-widest text-white/85">
        {heading}
      </div>
      <ul className="mt-1.5 space-y-1.5 text-sm text-white">
        <li className="flex items-start gap-2">
          <span className="mt-0.5 inline-flex w-16 shrink-0 text-[10px] font-bold uppercase tracking-widest text-white/60">
            Principle
          </span>
          <span className="flex-1 leading-snug">
            {principle ? principle.title.replace(/\.$/, '') : '—'}
          </span>
          <Check ok={principleCorrect} hidden={tone === 'correct'} />
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-0.5 inline-flex w-16 shrink-0 text-[10px] font-bold uppercase tracking-widest text-white/60">
            Action
          </span>
          <span className="flex-1 leading-snug">
            {action === 'doMoreOf' ? 'Boost · Do more of' : 'Clear · Stop'}
          </span>
          <Check ok={actionCorrect} hidden={tone === 'correct'} />
        </li>
      </ul>
    </div>
  );
}

function Check({ ok, hidden }: { ok: boolean; hidden: boolean }) {
  if (hidden) return null;
  return (
    <span
      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
        ok
          ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
          : 'border-rose-400/60 bg-rose-500/20 text-rose-200'
      }`}
      aria-label={ok ? 'Correct' : 'Needs another look'}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-3 w-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {ok ? (
          <polyline points="20 6 9 17 4 12" />
        ) : (
          <>
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="6" y1="18" x2="18" y2="6" />
          </>
        )}
      </svg>
    </span>
  );
}

// ─── Stat blocks ─────────────────────────────────────────────────────────

function Stat({
  label,
  value,
  accent,
  sub,
}: {
  label: string;
  value: number | string;
  accent: string;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur-xl">
      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </div>
      <div className={`text-2xl font-extrabold tabular-nums ${accent}`}>{value}</div>
      {sub && <div className="text-[10px] tracking-widest text-slate-500">{sub}</div>}
    </div>
  );
}

function RoundProgress({ index, total }: { index: number; total: number }) {
  const pct = ((index + 1) / Math.max(1, total)) * 100;
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur-xl">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Round</span>
        <span className="tabular-nums">
          {Math.min(index + 1, total)} / {total}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-brand-electric via-brand-magenta to-brand-coral"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 130, damping: 22 }}
        />
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
      {children}
    </div>
  );
}

function ActionTile({
  tone,
  label,
  sub,
  shortcut,
  onClick,
  disabled,
}: {
  tone: 'boost' | 'stop';
  label: string;
  sub: string;
  shortcut: string;
  onClick: () => void;
  disabled: boolean;
}) {
  const styles =
    tone === 'boost'
      ? 'border-emerald-400/40 bg-gradient-to-br from-emerald-500/15 via-emerald-500/10 to-emerald-700/5 hover:from-emerald-500/25 text-emerald-100'
      : 'border-rose-400/40 bg-gradient-to-br from-rose-500/15 via-rose-500/10 to-rose-700/5 hover:from-rose-500/25 text-rose-100';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`group flex h-[120px] flex-col items-center justify-center gap-1 rounded-3xl border-2 px-5 py-4 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy disabled:cursor-not-allowed disabled:opacity-50 ${styles}`}
    >
      <span className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
        {label}
      </span>
      <span className="text-[10px] uppercase tracking-widest text-white/85">
        {sub}
      </span>
      <span className="mt-1 rounded-full border border-white/15 bg-slate-950/40 px-2 py-0.5 text-[10px] tracking-widest text-slate-300">
        {shortcut}
      </span>
    </button>
  );
}
