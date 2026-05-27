import { motion } from 'framer-motion';
import type { Principle } from '../types/course';

type State = 'idle' | 'selected' | 'correct' | 'wrong';

type Props = {
  principle: Principle;
  /** Number key for keyboard binding (1–4). */
  index: number;
  state: State;
  onClick: () => void;
  disabled?: boolean;
};

/**
 * Glowing portal tile representing one Door 2 Principle. Title wraps to
 * 2 lines so the full name is always visible — the previous version
 * truncated long names like "Move fast. Simplify. Repeat." into "Move fa..."
 */
export function PrinciplePortal({
  principle,
  index,
  state,
  onClick,
  disabled,
}: Props) {
  const cls =
    state === 'correct'
      ? 'border-emerald-400/60 bg-gradient-to-br from-emerald-500/20 via-emerald-400/10 to-emerald-700/10 text-emerald-50 shadow-[0_0_50px_-10px_rgba(16,185,129,0.65)]'
      : state === 'wrong'
        ? 'border-rose-400/60 bg-gradient-to-br from-rose-500/20 via-rose-500/10 to-rose-700/10 text-rose-50 shadow-[0_0_50px_-10px_rgba(244,63,94,0.6)]'
        : state === 'selected'
          ? 'border-brand-coral/70 bg-gradient-to-br from-brand-coral/20 via-brand-magenta/15 to-brand-electric/15 text-white shadow-[0_0_60px_-10px_rgba(255,107,44,0.7)]'
          : 'border-white/15 bg-slate-950/55 text-white hover:border-white/35 hover:bg-slate-950/70';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled && state === 'idle' ? { y: -3 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      transition={{ type: 'spring', stiffness: 240, damping: 22 }}
      aria-pressed={state === 'selected'}
      aria-label={`Principle ${principle.glyph}: ${principle.title}`}
      className={`group relative flex h-full min-h-[120px] w-full items-start gap-3 rounded-2xl border-2 p-4 text-left backdrop-blur-xl transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy disabled:opacity-60 sm:p-5 ${cls}`}
    >
      {/* Number key chip */}
      <span
        className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/10 font-mono text-base font-extrabold text-white"
        aria-hidden
      >
        {index + 1}
      </span>

      <div className="min-w-0 flex-1">
        <div className="font-mono text-[10px] tracking-widest text-slate-400">
          Principle {principle.glyph}
        </div>
        <div className="mt-0.5 break-words text-base font-extrabold leading-tight text-white sm:text-lg">
          {principle.title.replace(/\.$/, '')}
        </div>
      </div>

      {state === 'selected' && (
        <motion.span
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="pointer-events-none absolute inset-0 rounded-2xl"
          style={{
            boxShadow:
              '0 0 0 1px rgba(255,107,44,0.45) inset, 0 0 30px rgba(255,107,44,0.25) inset',
          }}
        />
      )}
    </motion.button>
  );
}
