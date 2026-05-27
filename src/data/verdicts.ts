import type { Verdict, VerdictMeta } from '../types/course';

export const VERDICTS: Record<Verdict, VerdictMeta> = {
  strong: {
    label: 'Strong choice',
    short: 'Strong',
    className:
      'border-emerald-400/50 bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-400/30',
  },
  reasonable: {
    label: 'Reasonable but incomplete',
    short: 'Reasonable',
    className:
      'border-sky-400/50 bg-sky-500/15 text-sky-100 ring-1 ring-sky-400/30',
  },
  risky: {
    label: 'Risky choice',
    short: 'Risky',
    className:
      'border-amber-400/50 bg-amber-500/15 text-amber-100 ring-1 ring-amber-400/30',
  },
  missed: {
    label: 'Missed opportunity',
    short: 'Missed',
    className:
      'border-rose-400/50 bg-rose-500/15 text-rose-100 ring-1 ring-rose-400/30',
  },
};

export const VERDICT_POINTS: Record<Verdict, number> = {
  strong: 3,
  reasonable: 2,
  risky: 1,
  missed: 0,
};
