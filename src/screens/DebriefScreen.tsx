import { motion } from 'framer-motion';
import { GameShell } from '../components/GameShell';
import { HUD } from '../components/HUD';
import { Button } from '../components/Button';
import { useSound } from '../hooks/useSound';
import {
  usePerformanceAnalysis,
  type RoundInsight,
} from '../hooks/usePerformanceAnalysis';
import type { Progress } from '../hooks/useProgress';

type Props = {
  progress: Progress;
  onContinue: () => void;
  onRestart: () => void;
};

export function DebriefScreen({ progress, onContinue, onRestart }: Props) {
  const sound = useSound();
  const a = usePerformanceAnalysis(progress);

  return (
    <GameShell
      maxWidth="3xl"
      header={
        <HUD
          phaseLabel="Debrief"
          context="What your reads suggest, and where to focus next."
          onRestart={onRestart}
        />
      }
      center={
        <div className="mx-auto w-full max-w-3xl space-y-6">
          {/* Hero — single sentence summary */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-slate-200 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-coral" aria-hidden />
              Performance analysis
            </div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              Your read of the signals.
            </h1>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {a.summary}
            </p>
          </motion.div>

          {/* Top-line stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Tile
              label="Strong reads"
              value={`${a.totalCorrect} / ${a.totalAttempted}`}
              accent="text-emerald-300"
            />
            <Tile
              label="Judgement"
              value={`${Math.round(a.judgementPct * 100)}%`}
              accent="text-brand-coral"
            />
            <Tile
              label="Best streak"
              value={String(a.bestStreak)}
              accent="text-white"
            />
            <Tile
              label="Total score"
              value={String(a.totalScore)}
              accent="text-white"
            />
          </div>

          {/* Strengths + sharpen */}
          <div className="grid gap-4 lg:grid-cols-2">
            <BulletPanel
              tone="strength"
              title="What you are reading well"
              bullets={a.strengths}
            />
            <BulletPanel
              tone="sharpen"
              title="What to sharpen"
              bullets={a.sharpen}
            />
          </div>

          {/* Round-level insight */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-xl sm:p-5">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-300">
              Round-level insight
            </div>
            <ul className="mt-3 space-y-3">
              {a.rounds.map((r) => (
                <RoundInsightRow key={r.roundId} insight={r} />
              ))}
            </ul>
          </div>

          {/* Principle pattern (if available) */}
          {(a.strongestPrinciple || a.weakestPrinciple) && (
            <div className="grid gap-3 sm:grid-cols-2">
              {a.strongestPrinciple && (
                <PrinciplePill
                  tone="strong"
                  label="Strongest principle"
                  title={a.strongestPrinciple.title}
                  meta={`${a.strongestPrinciple.correct} / ${a.strongestPrinciple.attempted} reads strong`}
                />
              )}
              {a.weakestPrinciple && a.weakestPrinciple.attempted >= 2 && (
                <PrinciplePill
                  tone="practise"
                  label="Practise most"
                  title={a.weakestPrinciple.title}
                  meta={`${a.weakestPrinciple.correct} / ${a.weakestPrinciple.attempted} reads strong`}
                />
              )}
            </div>
          )}

          {/* Continue */}
          <div className="flex justify-end">
            <Button
              size="lg"
              onClick={() => {
                sound.play('click');
                onContinue();
              }}
            >
              Build my 30-day plan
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
  value: string;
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

function BulletPanel({
  tone,
  title,
  bullets,
}: {
  tone: 'strength' | 'sharpen';
  title: string;
  bullets: string[];
}) {
  const styles =
    tone === 'strength'
      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-100'
      : 'border-amber-400/30 bg-amber-500/10 text-amber-100';
  const dot =
    tone === 'strength' ? 'bg-emerald-300' : 'bg-amber-300';
  return (
    <div className={`rounded-2xl border p-4 backdrop-blur ${styles} sm:p-5`}>
      <div className="text-[10px] font-bold uppercase tracking-widest opacity-90">
        {title}
      </div>
      <ul className="mt-3 space-y-2.5">
        {bullets.map((b, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <span
              className={`mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full ${dot}`}
              aria-hidden
            />
            <span className="text-sm leading-relaxed text-white/95 sm:text-[15px]">
              {b}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RoundInsightRow({ insight }: { insight: RoundInsight }) {
  return (
    <li className="flex items-start gap-3">
      <div className="w-32 shrink-0 sm:w-40">
        <div className="text-[10px] font-mono tracking-widest text-slate-400">
          {insight.attempted > 0
            ? `${insight.correct} / ${insight.attempted}`
            : '—'}
        </div>
        <div className="text-sm font-semibold text-white">{insight.title}</div>
      </div>
      <p className="flex-1 text-sm leading-relaxed text-slate-200">
        {insight.insight}
      </p>
    </li>
  );
}

function PrinciplePill({
  tone,
  label,
  title,
  meta,
}: {
  tone: 'strong' | 'practise';
  label: string;
  title: string;
  meta: string;
}) {
  const styles =
    tone === 'strong'
      ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
      : 'border-sky-400/40 bg-sky-500/10 text-sky-100';
  return (
    <div className={`rounded-2xl border p-4 backdrop-blur ${styles}`}>
      <div className="text-[10px] font-bold uppercase tracking-widest opacity-90">
        {label}
      </div>
      <div className="mt-1 text-lg font-extrabold leading-tight text-white sm:text-xl">
        {title}
      </div>
      <div className="mt-1 text-[11px] tracking-widest text-white/70">
        {meta}
      </div>
    </div>
  );
}
