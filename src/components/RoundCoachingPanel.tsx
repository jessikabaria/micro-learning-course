import { motion } from 'framer-motion';
import type { GameItemResult, Round } from '../types/course';
import { getGameItem } from '../data/gameItems';
import { Button } from './Button';

type Props = {
  round: Round;
  results: GameItemResult[];
  bestStreak: number;
  isFinalRound: boolean;
  onContinue: () => void;
};

/**
 * Between-round coaching: how the learner did, which signals they missed,
 * and what to keep an eye on in the next round.
 */
export function RoundCoachingPanel({
  round,
  results,
  bestStreak,
  isFinalRound,
  onContinue,
}: Props) {
  const correctCount = results.filter((r) => r.correct).length;
  const wrongCount = results.filter((r) => !r.correct && r.picked !== null).length;
  const missedCount = results.filter((r) => r.picked === null).length;

  const missedItems = results
    .filter((r) => !r.correct)
    .map((r) => getGameItem(r.itemId))
    .filter(Boolean);

  const takeaway = takeawayFor(round.id, correctCount, wrongCount + missedCount);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/70 shadow-2xl backdrop-blur-xl">
        <div className="bg-gradient-to-r from-brand-electric/30 via-brand-magenta/30 to-brand-coral/30 px-5 py-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-white/85">
            Round complete · {round.title}
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <Tile label="Strong reads" value={correctCount} accent="text-emerald-300" />
            <Tile
              label="Risk / missed"
              value={wrongCount + missedCount}
              accent="text-rose-300"
            />
            <Tile
              label="Best streak"
              value={bestStreak}
              accent="text-brand-coral"
            />
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-brand-coral">
              Takeaway
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-100">
              {takeaway}
            </p>
          </div>

          {missedItems.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Re-look at these signals
              </div>
              <ul className="space-y-2">
                {missedItems.slice(0, 3).map(
                  (item) =>
                    item && (
                      <li
                        key={item.id}
                        className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200"
                      >
                        <div className="font-semibold text-white">{item.text}</div>
                        <div className="mt-1 text-xs text-slate-300">
                          {item.feedback}
                        </div>
                      </li>
                    ),
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Button size="lg" onClick={onContinue}>
          {isFinalRound ? 'Debrief the run' : 'Next round'}
        </Button>
      </div>
    </motion.div>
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
    <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </div>
      <div className={`mt-1 text-2xl font-extrabold tabular-nums ${accent}`}>
        {value}
      </div>
    </div>
  );
}

function takeawayFor(roundId: string, correct: number, missed: number): string {
  if (roundId === 'r1') {
    if (missed === 0)
      return 'Clean warm-up. The clearer signals are obvious — keep that pattern recognition as the difficulty climbs.';
    if (correct >= missed)
      return 'Solid read on the obvious signals. Watch for the ones that look harmless but quietly create drag.';
    return 'A couple of clearer signals slipped through. Ask: does this build momentum, or does it create drag downstream?';
  }
  if (roundId === 'r2') {
    if (missed === 0)
      return 'Good speed under a clock. You held judgement and pace together — that is the Door 2 default.';
    if (correct >= missed)
      return 'Speed and judgement together is the goal. When in doubt, ask which side keeps options open for the team.';
    return 'A timer narrows attention. Pre-decide your default: when uncertain, route toward action that creates options.';
  }
  // r3
  if (missed === 0)
    return 'Sharp judgement on ambiguous signals. The principle, not the wording, was your guide. That is the read.';
  if (correct >= missed)
    return 'Most ambiguous signals are not about right or wrong — they are about what the principle would do here.';
  return 'Ambiguous signals reward principle over pattern. Re-read each principle\'s "Stop" list — it is the early-warning list.';
}
