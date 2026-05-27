import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { GameShell } from '../components/GameShell';
import { HUD } from '../components/HUD';
import { Button } from '../components/Button';
import { CommitmentCard } from '../components/CommitmentCard';
import { rounds } from '../data/rounds';
import { getGameItem } from '../data/gameItems';
import { doMoreOptions, stopOptions } from '../data/reflection';
import { useSound } from '../hooks/useSound';
import type { Progress, ReflectionPicks } from '../hooks/useProgress';

type Props = {
  progress: Progress;
  picks: ReflectionPicks;
  onPick: (next: Partial<ReflectionPicks>) => void;
  onContinue: () => void;
  onRestart: () => void;
};

export function DebriefScreen({
  progress,
  picks,
  onPick,
  onContinue,
  onRestart,
}: Props) {
  const sound = useSound();

  const summary = useMemo(() => {
    let strong = 0;
    let other = 0;
    let totalScore = 0;
    let bestStreak = 0;

    rounds.forEach((round) => {
      const r = progress.roundResults[round.id];
      if (!r) return;
      totalScore += r.score;
      bestStreak = Math.max(bestStreak, r.bestStreak);
      r.results.forEach((res) => {
        if (res.correct) strong += 1;
        else other += 1;
      });
    });

    let standOutWin = null as ReturnType<typeof getGameItem> | null;
    let standOutMiss = null as ReturnType<typeof getGameItem> | null;
    for (const round of rounds) {
      const r = progress.roundResults[round.id];
      if (!r) continue;
      const win = r.results.find((res) => res.correct);
      if (!standOutWin && win) standOutWin = getGameItem(win.itemId) ?? null;
      const miss = r.results.find((res) => !res.correct);
      if (!standOutMiss && miss) standOutMiss = getGameItem(miss.itemId) ?? null;
      if (standOutWin && standOutMiss) break;
    }

    return { strong, other, totalScore, bestStreak, standOutWin, standOutMiss };
  }, [progress.roundResults]);

  const ready = picks.doMoreOfId !== null && picks.stopId !== null;

  return (
    <GameShell
      header={
        <HUD
          phaseLabel="Debrief"
          context="One quick look back, one commitment forward"
          onRestart={onRestart}
        />
      }
      center={
        <div className="mx-auto w-full max-w-4xl space-y-6">
          {/* Hero */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-slate-200 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-coral" aria-hidden />
              How that played
            </div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              Strong reads, sharper next time.
            </h1>
          </motion.div>

          {/* Stats — compact and large */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Tile label="Strong reads" value={summary.strong} accent="text-emerald-300" />
            <Tile label="Risk / missed" value={summary.other} accent="text-rose-300" />
            <Tile label="Best streak" value={summary.bestStreak} accent="text-brand-coral" />
            <Tile label="Score" value={summary.totalScore} accent="text-white" />
          </div>

          {/* What went well / what to sharpen */}
          {(summary.standOutWin || summary.standOutMiss) && (
            <div className="grid gap-3 sm:grid-cols-2">
              {summary.standOutWin && (
                <Highlight tone="win" title="You handled this well" item={summary.standOutWin} />
              )}
              {summary.standOutMiss && (
                <Highlight tone="lose" title="One to sharpen" item={summary.standOutMiss} />
              )}
            </div>
          )}

          {/* Commitment */}
          <div>
            <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
              Pick one to do, one to stop.
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              The smallest unit of change that compounds.
            </p>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <PickerColumn
                tone="do"
                title="Do more of"
                options={doMoreOptions.map((o) => ({ id: o.id, label: o.label }))}
                selectedId={picks.doMoreOfId}
                onSelect={(id) => {
                  sound.play('click');
                  onPick({ doMoreOfId: id });
                }}
              />
              <PickerColumn
                tone="stop"
                title="Stop"
                options={stopOptions.map((o) => ({ id: o.id, label: o.label }))}
                selectedId={picks.stopId}
                onSelect={(id) => {
                  sound.play('click');
                  onPick({ stopId: id });
                }}
              />
            </div>

            {ready && (
              <div className="mt-4">
                <CommitmentCard doMoreOfId={picks.doMoreOfId} stopId={picks.stopId} />
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              size="lg"
              disabled={!ready}
              onClick={() => {
                sound.play('click');
                onContinue();
              }}
            >
              {ready ? 'See my achievement' : 'Pick one of each to continue'}
            </Button>
          </div>
        </div>
      }
    />
  );
}

function Tile({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-xl">
      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </div>
      <div className={`mt-1 text-3xl font-extrabold tabular-nums ${accent}`}>
        {value}
      </div>
    </div>
  );
}

function Highlight({
  tone,
  title,
  item,
}: {
  tone: 'win' | 'lose';
  title: string;
  item: ReturnType<typeof getGameItem>;
}) {
  if (!item) return null;
  const styles =
    tone === 'win'
      ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
      : 'border-rose-400/40 bg-rose-500/10 text-rose-100';
  return (
    <div className={`rounded-2xl border p-4 backdrop-blur ${styles}`}>
      <div className="text-[10px] font-bold uppercase tracking-widest opacity-90">
        {title}
      </div>
      <p className="mt-1 text-base font-semibold text-white">{item.text}</p>
      <p className="mt-1.5 text-xs leading-relaxed opacity-90">
        {tone === 'win' ? item.consequence : item.feedback}
      </p>
    </div>
  );
}

function PickerColumn({
  tone,
  title,
  options,
  selectedId,
  onSelect,
}: {
  tone: 'do' | 'stop';
  title: string;
  options: { id: string; label: string }[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const headStyles =
    tone === 'do'
      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-100'
      : 'border-rose-400/30 bg-rose-500/10 text-rose-100';
  const pickedStyles =
    tone === 'do'
      ? 'border-emerald-400/60 bg-emerald-500/15 ring-1 ring-emerald-400/40'
      : 'border-rose-400/60 bg-rose-500/15 ring-1 ring-rose-400/40';

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-xl">
      <div className={`mb-3 rounded-xl border ${headStyles} px-3 py-1.5`}>
        <div className="text-[10px] font-bold uppercase tracking-widest opacity-90">
          {title}
        </div>
      </div>

      <ul role="radiogroup" aria-label={title} className="space-y-2">
        {options.map((opt) => {
          const isPicked = selectedId === opt.id;
          return (
            <li key={opt.id}>
              <button
                type="button"
                role="radio"
                aria-checked={isPicked}
                onClick={() => onSelect(opt.id)}
                className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy ${
                  isPicked
                    ? pickedStyles
                    : 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10'
                }`}
              >
                <span
                  className={`mt-1 inline-block h-3.5 w-3.5 shrink-0 rounded-full border-2 ${
                    isPicked
                      ? tone === 'do'
                        ? 'border-emerald-300 bg-emerald-300'
                        : 'border-rose-300 bg-rose-300'
                      : 'border-white/40'
                  }`}
                  aria-hidden
                />
                <span className="text-slate-100">{opt.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
