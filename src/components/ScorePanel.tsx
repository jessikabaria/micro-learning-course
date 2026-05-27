import { motion, AnimatePresence } from 'framer-motion';

type LastFeedback = {
  verdictLabel: string;
  verdictTone: 'strong' | 'risk';
  /** What the principle is + 1-line consequence. */
  why: string;
};

type Props = {
  score: number;
  streak: number;
  bestStreak: number;
  /** "Round 2 of 3" etc. */
  roundLabel: string;
  /** "3 / 5 cards" etc. */
  itemLabel?: string;
  /** Items completed in this round — drives the round progress bar. */
  roundProgressPct: number;
  /** Verdict + 1-liner for the most recent classification. */
  lastFeedback?: LastFeedback | null;
};

export function ScorePanel({
  score,
  streak,
  bestStreak,
  roundLabel,
  itemLabel,
  roundProgressPct,
  lastFeedback,
}: Props) {
  return (
    <div className="space-y-3">
      {/* Round header */}
      <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-xl">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {roundLabel}
            </div>
            {itemLabel && (
              <div className="mt-0.5 text-xs text-slate-300">{itemLabel}</div>
            )}
          </div>
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-brand-electric via-brand-magenta to-brand-coral"
            initial={false}
            animate={{ width: `${Math.max(0, Math.min(100, roundProgressPct))}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          />
        </div>
      </div>

      {/* Score + streak */}
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Score" value={score} accent="text-white" />
        <Stat
          label="Streak"
          value={streak}
          accent={streak > 0 ? 'text-brand-coral' : 'text-slate-300'}
          sub={bestStreak > 0 ? `Best ${bestStreak}` : undefined}
        />
      </div>

      {/* Last feedback (live region) */}
      <div
        aria-live="polite"
        className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-xl"
      >
        <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Last signal
        </div>
        <AnimatePresence mode="wait">
          {lastFeedback ? (
            <motion.div
              key={lastFeedback.verdictLabel + lastFeedback.why}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div
                className={`mb-2 inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest ${
                  lastFeedback.verdictTone === 'strong'
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-rose-400/40 bg-rose-500/10 text-rose-200'
                }`}
              >
                {lastFeedback.verdictLabel}
              </div>
              <p className="text-xs leading-relaxed text-slate-200">
                {lastFeedback.why}
              </p>
            </motion.div>
          ) : (
            <p className="text-xs italic text-slate-500">
              Classify a behaviour to see the signal feedback.
            </p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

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
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-xl">
      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </div>
      <div className={`mt-1 text-2xl font-extrabold tabular-nums ${accent}`}>
        {value}
      </div>
      {sub && <div className="text-[10px] tracking-widest text-slate-500">{sub}</div>}
    </div>
  );
}
