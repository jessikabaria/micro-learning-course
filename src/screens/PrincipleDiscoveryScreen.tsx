import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameShell } from '../components/GameShell';
import { HUD } from '../components/HUD';
import { Button } from '../components/Button';
import { principles } from '../data/courseContent';
import { useSound } from '../hooks/useSound';
import type { Principle, PrincipleId, SignalCategory } from '../types/course';

type Props = {
  discoveredIds: string[];
  onDiscover: (principleId: PrincipleId) => void;
  onContinue: () => void;
  onRestart: () => void;
};

type CardState =
  | { kind: 'closed' }
  | { kind: 'reading' }
  | { kind: 'practising'; picked: SignalCategory | null }
  | { kind: 'discovered' };

/**
 * Principle Discovery — every card owns its own state and grows with content.
 * Layout: 2×2 on desktop, single column stack on mobile. No height cap so
 * cards never clip text.
 */
export function PrincipleDiscoveryScreen({
  discoveredIds,
  onDiscover,
  onContinue,
  onRestart,
}: Props) {
  const sound = useSound();
  const [stateById, setStateById] = useState<Record<string, CardState>>(() => {
    const init: Record<string, CardState> = {};
    principles.forEach((p) => {
      init[p.id] = discoveredIds.includes(p.id)
        ? { kind: 'discovered' }
        : { kind: 'closed' };
    });
    return init;
  });

  const allDiscovered = principles.every((p) => discoveredIds.includes(p.id));

  const set = (id: PrincipleId, s: CardState) =>
    setStateById((prev) => ({ ...prev, [id]: s }));

  const open = (p: Principle) => {
    sound.play('click');
    set(p.id, { kind: 'reading' });
  };

  const startPractice = (p: Principle) => {
    set(p.id, { kind: 'practising', picked: null });
  };

  const pick = (p: Principle, picked: SignalCategory) => {
    const sample = sampleFor(p);
    const correct = picked === sample.category;
    sound.play(correct ? 'strong' : 'risky');
    set(p.id, { kind: 'practising', picked });
    if (correct) {
      window.setTimeout(() => {
        onDiscover(p.id);
        set(p.id, { kind: 'discovered' });
      }, 700);
    }
  };

  return (
    <GameShell
      maxWidth="3xl"
      header={
        <HUD
          phaseLabel="Step 1 — Discover the principles"
          context="Tap each card. One quick read. One signal each."
          onRestart={onRestart}
        />
      }
      center={
        <div className="space-y-6">
          {/* Topline */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
                Learn the four Door 2 Principles.
              </h1>
              <p className="mt-2 text-base leading-relaxed text-slate-300">
                Open each card to see what the principle means in one sentence. Then try
                a quick read of one behaviour signal — does it build momentum or create
                drag? Unlock all four to start the games.
              </p>
            </div>
            <ProgressDots total={principles.length} done={discoveredIds.length} />
          </div>

          {/* 2×2 grid */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {principles.map((p) => {
              const state = stateById[p.id] ?? { kind: 'closed' };
              return (
                <PrincipleCard
                  key={p.id}
                  principle={p}
                  state={state}
                  onOpen={() => open(p)}
                  onStartPractice={() => startPractice(p)}
                  onPick={(c) => pick(p, c)}
                />
              );
            })}
          </div>

          {/* Continue */}
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-end">
            {!allDiscovered && (
              <p className="text-sm text-slate-400">
                Unlock all four to start the game ({discoveredIds.length} / {principles.length}).
              </p>
            )}
            <Button
              size="lg"
              disabled={!allDiscovered}
              onClick={() => {
                sound.play('complete');
                onContinue();
              }}
            >
              Start Round 1
            </Button>
          </div>
        </div>
      }
    />
  );
}

// ─── Card ──────────────────────────────────────────────────────────────────

function PrincipleCard({
  principle,
  state,
  onOpen,
  onStartPractice,
  onPick,
}: {
  principle: Principle;
  state: CardState;
  onOpen: () => void;
  onStartPractice: () => void;
  onPick: (cat: SignalCategory) => void;
}) {
  const isClosed = state.kind === 'closed';
  const isDiscovered = state.kind === 'discovered';
  const tone = isDiscovered
    ? 'border-emerald-400/40 bg-gradient-to-br from-emerald-500/10 to-emerald-700/5'
    : isClosed
      ? 'border-white/15 bg-slate-950/55'
      : 'border-brand-coral/40 bg-gradient-to-br from-brand-coral/10 via-brand-magenta/10 to-brand-electric/10 shadow-[0_0_50px_-15px_rgba(255,107,44,0.55)]';

  // Always render as a div so the inner buttons (e.g. Try one signal, Pick options)
  // are not nested inside a <button>. The closed state has a single button overlay.
  return (
    <div
      className={`group relative flex w-full flex-col overflow-hidden rounded-3xl border-2 p-5 backdrop-blur-xl transition-all sm:p-6 ${tone}`}
    >
      <div className="flex items-start justify-between">
        <div className="font-mono text-[11px] tracking-widest text-slate-400">
          Principle {principle.glyph}
        </div>
        {isDiscovered && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-200">
            <Check />
            Unlocked
          </span>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {state.kind === 'closed' && (
          <motion.div
            key="closed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative"
          >
            <h3 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-[26px]">
              {principle.title.replace(/\.$/, '')}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Tap to open and try one signal.
            </p>
            <div className="mt-5">
              <Button
                onClick={onOpen}
                aria-label={`Open principle ${principle.glyph}: ${principle.title}`}
              >
                Open
              </Button>
            </div>

            {/* Decorative big glyph in the corner */}
            <div
              aria-hidden
              className="pointer-events-none absolute right-0 top-0 select-none text-[100px] font-extrabold leading-none tracking-tight text-white/[0.06] sm:text-[120px]"
            >
              {principle.glyph}
            </div>
          </motion.div>
        )}

        {state.kind === 'reading' && (
          <motion.div
            key="reading"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <h3 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-[26px]">
              {principle.title.replace(/\.$/, '')}
            </h3>
            <p className="text-base leading-relaxed text-slate-200">
              {principle.tagline}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <ExampleRow tone="do" text={principle.doMoreOf[0]} />
              <ExampleRow tone="stop" text={principle.stop[0]} />
            </div>
            <Button onClick={onStartPractice} className="w-full sm:w-auto">
              Try one signal
            </Button>
          </motion.div>
        )}

        {state.kind === 'practising' && (
          <motion.div
            key="practising"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <div className="text-[10px] font-bold uppercase tracking-widest text-brand-coral">
              {principle.title.replace(/\.$/, '')} · Try one
            </div>
            <p className="text-lg font-semibold leading-snug text-white sm:text-xl">
              {sampleFor(principle).text}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <ChoiceTile
                tone="do"
                label="Do more of"
                disabled={state.picked !== null}
                isSelected={state.picked === 'doMoreOf'}
                isCorrect={
                  state.picked === 'doMoreOf' &&
                  sampleFor(principle).category === 'doMoreOf'
                }
                isWrong={
                  state.picked === 'doMoreOf' &&
                  sampleFor(principle).category !== 'doMoreOf'
                }
                onClick={() => onPick('doMoreOf')}
              />
              <ChoiceTile
                tone="stop"
                label="Stop"
                disabled={state.picked !== null}
                isSelected={state.picked === 'stop'}
                isCorrect={
                  state.picked === 'stop' &&
                  sampleFor(principle).category === 'stop'
                }
                isWrong={
                  state.picked === 'stop' &&
                  sampleFor(principle).category !== 'stop'
                }
                onClick={() => onPick('stop')}
              />
            </div>
            {state.picked !== null && (
              <FeedbackLine correct={state.picked === sampleFor(principle).category} />
            )}
          </motion.div>
        )}

        {state.kind === 'discovered' && (
          <motion.div
            key="discovered"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-3"
          >
            <h3 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-[26px]">
              {principle.title.replace(/\.$/, '')}
            </h3>
            <p className="text-base leading-relaxed text-slate-200">
              {principle.tagline}
            </p>
            <p className="text-sm font-semibold text-emerald-200">
              You will see signals from this principle in the games.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProgressDots({ total, done }: { total: number; done: number }) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-300">
      <span className="font-mono text-xs uppercase tracking-widest text-slate-400">
        {done} / {total}
      </span>
      <div className="flex items-center gap-1">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={`h-2 w-7 rounded-full ${
              i < done
                ? 'bg-gradient-to-r from-brand-electric to-brand-coral'
                : 'bg-white/10'
            }`}
            aria-hidden
          />
        ))}
      </div>
    </div>
  );
}

function ExampleRow({ tone, text }: { tone: 'do' | 'stop'; text: string }) {
  const styles =
    tone === 'do'
      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-100'
      : 'border-rose-400/30 bg-rose-500/10 text-rose-100';
  const label = tone === 'do' ? 'Do more of' : 'Stop';
  return (
    <div className={`rounded-xl border px-3 py-2.5 ${styles}`}>
      <div className="text-[10px] font-bold uppercase tracking-widest opacity-90">
        {label}
      </div>
      <div className="mt-0.5 text-sm leading-snug text-white">{text}</div>
    </div>
  );
}

function ChoiceTile({
  tone,
  label,
  onClick,
  disabled,
  isSelected,
  isCorrect,
  isWrong,
}: {
  tone: 'do' | 'stop';
  label: string;
  onClick: () => void;
  disabled: boolean;
  isSelected: boolean;
  isCorrect: boolean;
  isWrong: boolean;
}) {
  const baseTone =
    tone === 'do'
      ? 'border-emerald-400/40 bg-emerald-500/10 hover:bg-emerald-500/20'
      : 'border-rose-400/40 bg-rose-500/10 hover:bg-rose-500/20';
  const ring = isCorrect
    ? 'ring-2 ring-emerald-400/70 shadow-[0_0_30px_-10px_rgba(16,185,129,0.6)]'
    : isWrong
      ? 'ring-2 ring-amber-400/70'
      : isSelected
        ? 'ring-2 ring-white/40'
        : '';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex h-12 items-center justify-center rounded-xl border-2 px-3 text-base font-extrabold tracking-tight text-white transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy disabled:cursor-not-allowed ${baseTone} ${ring}`}
    >
      {label}
    </button>
  );
}

function FeedbackLine({ correct }: { correct: boolean }) {
  return (
    <p
      className={`text-sm font-medium ${
        correct ? 'text-emerald-200' : 'text-amber-200'
      }`}
    >
      {correct ? 'Strong read. Card unlocked.' : 'Not the move here. Try the other side.'}
    </p>
  );
}

function Check() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-3 w-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

// ─── Sample picker ────────────────────────────────────────────────────────
type Sample = { text: string; category: SignalCategory };

function sampleFor(p: Principle): Sample {
  const useDo: Record<string, boolean> = {
    'raise-bar': true,
    'turn-action': false,
    'thrive-change': true,
    'move-fast': false,
  };
  const isDo = useDo[p.id] ?? true;
  const items = isDo ? p.doMoreOf : p.stop;
  const text = items[1] ?? items[0];
  return { text, category: isDo ? 'doMoreOf' : 'stop' };
}
