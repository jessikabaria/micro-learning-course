import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameShell } from '../components/GameShell';
import { HUD } from '../components/HUD';
import { Button } from '../components/Button';
import { PrincipleDoor } from '../components/PrincipleDoor';
import { principles } from '../data/courseContent';
import { useSound } from '../hooks/useSound';
import type { Principle, PrincipleId, SignalCategory } from '../types/course';

type Props = {
  /** Principles already discovered in this session. */
  discoveredIds: string[];
  onDiscover: (principleId: PrincipleId) => void;
  onContinue: () => void;
  onRestart: () => void;
};

type FocusState =
  | { kind: 'empty' }
  | { kind: 'reading'; principle: Principle }
  | { kind: 'practising'; principle: Principle; sample: SampleSignal };

type SampleSignal = {
  text: string;
  category: SignalCategory;
};

/**
 * "Learn by doing" replacement for the briefing/tutorial.
 *
 * - 4 doors (one per principle).
 * - Tap a door → focus area shows: title, one-line meaning, two example signals,
 *   then a 1-question mini-task ("Which side does this go on?")
 * - Classify correctly → door unlocks. Else stay open and try again.
 * - Once all 4 unlocked → CTA enables.
 */
export function PrincipleDiscoveryScreen({
  discoveredIds,
  onDiscover,
  onContinue,
  onRestart,
}: Props) {
  const sound = useSound();
  const [activeId, setActiveId] = useState<PrincipleId | null>(null);
  const [focus, setFocus] = useState<FocusState>({ kind: 'empty' });
  const [picked, setPicked] = useState<SignalCategory | null>(null);

  const allDiscovered = principles.every((p) => discoveredIds.includes(p.id));

  const openDoor = (p: Principle) => {
    sound.play('click');
    setActiveId(p.id);
    setPicked(null);
    setFocus({ kind: 'reading', principle: p });
  };

  const beginPractice = (p: Principle) => {
    const sample = sampleFor(p);
    setPicked(null);
    setFocus({ kind: 'practising', principle: p, sample });
  };

  const handlePick = (cat: SignalCategory) => {
    if (focus.kind !== 'practising' || picked !== null) return;
    setPicked(cat);
    const correct = cat === focus.sample.category;
    sound.play(correct ? 'strong' : 'risky');
    if (correct) {
      // small delay so the user sees the green confirmation, then unlock
      window.setTimeout(() => {
        onDiscover(focus.principle.id);
        setActiveId(null);
        setFocus({ kind: 'empty' });
        setPicked(null);
      }, 900);
    }
  };

  return (
    <GameShell
      header={
        <HUD
          phaseLabel="Step 1 — Discover the principles"
          context="Tap each door. One quick read each."
          onRestart={onRestart}
        />
      }
      center={
        <div className="space-y-5">
          {/* Title + progress dots */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                Open four doors. Read four signals.
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                Tap a door, see the principle in one line, and route one behaviour
                signal to "Do more of" or "Stop." Unlock all four to start the game.
              </p>
            </div>
            <ProgressDots
              total={principles.length}
              done={discoveredIds.length}
            />
          </div>

          {/* Door grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {principles.map((p, i) => {
              const state = discoveredIds.includes(p.id)
                ? 'discovered'
                : activeId === p.id
                  ? 'active'
                  : 'closed';
              return (
                <PrincipleDoor
                  key={p.id}
                  principle={p}
                  state={state}
                  index={i}
                  onClick={() => openDoor(p)}
                />
              );
            })}
          </div>

          {/* Focus area */}
          <div className="min-h-[280px]">
            <AnimatePresence mode="wait">
              {focus.kind === 'empty' && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-slate-950/35 p-8 text-center backdrop-blur-xl"
                >
                  <p className="text-lg font-semibold text-white sm:text-xl">
                    {allDiscovered
                      ? 'All four doors are open.'
                      : 'Tap any door to begin.'}
                  </p>
                  <p className="mt-1.5 max-w-md text-sm text-slate-300">
                    {allDiscovered
                      ? 'Ready to play. The game uses these same principles.'
                      : 'Each principle takes about 15 seconds to discover.'}
                  </p>
                  {allDiscovered && (
                    <Button
                      size="lg"
                      onClick={() => {
                        sound.play('complete');
                        onContinue();
                      }}
                      className="mt-5"
                    >
                      Start Round 1
                    </Button>
                  )}
                </motion.div>
              )}

              {focus.kind === 'reading' && (
                <ReadingPanel
                  key={`reading-${focus.principle.id}`}
                  principle={focus.principle}
                  onPractise={() => beginPractice(focus.principle)}
                />
              )}

              {focus.kind === 'practising' && (
                <PractisePanel
                  key={`practising-${focus.principle.id}`}
                  principle={focus.principle}
                  sample={focus.sample}
                  picked={picked}
                  onPick={handlePick}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      }
    />
  );
}

function ProgressDots({ total, done }: { total: number; done: number }) {
  return (
    <div className="flex items-center gap-2 text-xs text-slate-400">
      <span className="font-mono uppercase tracking-widest">
        {done} / {total}
      </span>
      <div className="flex items-center gap-1">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={`h-2 w-6 rounded-full ${
              i < done ? 'bg-gradient-to-r from-brand-electric to-brand-coral' : 'bg-white/10'
            }`}
            aria-hidden
          />
        ))}
      </div>
    </div>
  );
}

function ReadingPanel({
  principle,
  onPractise,
}: {
  principle: Principle;
  onPractise: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3 }}
      className="grid gap-4 rounded-3xl border border-white/15 bg-slate-950/65 p-5 backdrop-blur-xl shadow-2xl sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end"
    >
      <div className="space-y-3">
        <div className="text-[10px] font-mono uppercase tracking-widest text-brand-coral">
          Principle {principle.glyph}
        </div>
        <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
          {principle.title.replace(/\.$/, '')}
        </h2>
        <p className="max-w-xl text-base leading-relaxed text-slate-200">
          {oneLineMeaning(principle)}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <ExampleRow tone="do" text={principle.doMoreOf[0]} />
          <ExampleRow tone="stop" text={principle.stop[0]} />
        </div>
      </div>
      <div className="flex flex-col items-stretch gap-2 sm:items-end lg:items-stretch lg:justify-end">
        <Button size="lg" onClick={onPractise} className="lg:min-w-[200px]">
          Try one signal
        </Button>
        <p className="text-xs text-slate-400 lg:text-right">
          15 seconds. Then this principle is unlocked.
        </p>
      </div>
    </motion.div>
  );
}

function PractisePanel({
  principle,
  sample,
  picked,
  onPick,
}: {
  principle: Principle;
  sample: SampleSignal;
  picked: SignalCategory | null;
  onPick: (cat: SignalCategory) => void;
}) {
  const correct = picked !== null && picked === sample.category;
  const wrong = picked !== null && picked !== sample.category;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3 }}
      className="rounded-3xl border border-white/15 bg-slate-950/65 p-5 backdrop-blur-xl shadow-2xl sm:p-6"
    >
      <div className="flex items-center justify-between">
        <div className="text-[10px] font-mono uppercase tracking-widest text-brand-coral">
          Principle {principle.glyph} · Try one
        </div>
        <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
          Pick a side to unlock
        </div>
      </div>

      <p className="mt-3 text-2xl font-semibold leading-snug text-white sm:text-3xl">
        {sample.text}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
        <ChoiceTile
          tone="do"
          label="Do more of"
          shortcut="←"
          disabled={picked !== null}
          isSelected={picked === 'doMoreOf'}
          isCorrect={picked === 'doMoreOf' && sample.category === 'doMoreOf'}
          isWrong={picked === 'doMoreOf' && sample.category !== 'doMoreOf'}
          onClick={() => onPick('doMoreOf')}
        />
        <ChoiceTile
          tone="stop"
          label="Stop"
          shortcut="→"
          disabled={picked !== null}
          isSelected={picked === 'stop'}
          isCorrect={picked === 'stop' && sample.category === 'stop'}
          isWrong={picked === 'stop' && sample.category !== 'stop'}
          onClick={() => onPick('stop')}
        />
      </div>

      <AnimatePresence>
        {picked !== null && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${
              correct
                ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
                : 'border-amber-400/40 bg-amber-500/10 text-amber-100'
            }`}
          >
            {correct
              ? 'Strong read. Door unlocked.'
              : 'Not the move here. Try the other side.'}
            {wrong && (
              <span className="mt-2 block text-xs text-amber-100/80">
                Hint: this behaviour {sample.category === 'doMoreOf'
                  ? 'creates momentum — that goes in "Do more of."'
                  : 'creates drag or risk — that goes in "Stop."'}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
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
      <div className="mt-0.5 text-sm leading-relaxed text-white">{text}</div>
    </div>
  );
}

function ChoiceTile({
  tone,
  label,
  shortcut,
  onClick,
  disabled,
  isSelected,
  isCorrect,
  isWrong,
}: {
  tone: 'do' | 'stop';
  label: string;
  shortcut: string;
  onClick: () => void;
  disabled: boolean;
  isSelected: boolean;
  isCorrect: boolean;
  isWrong: boolean;
}) {
  const baseTone =
    tone === 'do'
      ? 'border-emerald-400/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-100'
      : 'border-rose-400/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-100';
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
      className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-4 py-5 text-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy disabled:cursor-not-allowed ${baseTone} ${ring}`}
    >
      <span className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
        {label}
      </span>
      <span className="text-[10px] tracking-widest opacity-80">{shortcut}</span>
    </button>
  );
}

function oneLineMeaning(p: Principle): string {
  // Drop trailing colon/period and collapse the source tagline into one short
  // sentence. The current taglines are already one-liners; this guards against
  // accidental edits adding more.
  const t = p.tagline.replace(/\s+/g, ' ').trim();
  // Take the first sentence only
  const first = t.split(/(?<=[.!?])\s+/)[0];
  return first.replace(/\.$/, '.') ?? t;
}

function sampleFor(p: Principle): SampleSignal {
  // Use a stable bullet from each principle's existing data so the
  // mini-task matches what the learner just read.
  // We pick a bullet that is NOT the one shown in the read panel (index 0)
  // so the user does not just memorise the last thing they saw.
  const useDoMore = useSampleAsDoMore(p.id);
  const items = useDoMore ? p.doMoreOf : p.stop;
  const text = items[1] ?? items[0];
  return { text, category: useDoMore ? 'doMoreOf' : 'stop' };
}

function useSampleAsDoMore(id: string): boolean {
  // Alternate by principle so half the mini-tasks are "Do more of" and half
  // are "Stop", so the user has to think rather than match a pattern.
  switch (id) {
    case 'raise-bar':
      return true;
    case 'turn-action':
      return false;
    case 'thrive-change':
      return true;
    case 'move-fast':
      return false;
    default:
      return true;
  }
}
