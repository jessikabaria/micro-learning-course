import { motion } from 'framer-motion';

type Props = {
  /** 0–100 */
  value: number;
  label?: string;
  step?: { current: number; total: number };
};

export function ProgressBar({ value, label, step }: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
        <span>{label ?? 'Progress'}</span>
        {step && (
          <span className="tabular-nums text-slate-400">
            Step {step.current} of {step.total}
          </span>
        )}
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        aria-label={label ?? 'Course progress'}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-brand-electric via-brand-magenta to-brand-coral"
          initial={false}
          animate={{ width: `${clamped}%` }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
        />
      </div>
    </div>
  );
}
