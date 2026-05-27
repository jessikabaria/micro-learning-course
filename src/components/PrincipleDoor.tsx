import { motion } from 'framer-motion';
import type { Principle } from '../types/course';

type State = 'closed' | 'active' | 'discovered';

type Props = {
  principle: Principle;
  state: State;
  index: number;
  onClick: () => void;
};

export function PrincipleDoor({ principle, state, index, onClick }: Props) {
  const isActive = state === 'active';
  const isDiscovered = state === 'discovered';

  const stateClasses = isActive
    ? 'border-brand-coral/60 bg-gradient-to-br from-brand-coral/15 via-brand-magenta/15 to-brand-electric/15 shadow-[0_0_60px_-15px_rgba(255,107,44,0.65)]'
    : isDiscovered
      ? 'border-emerald-400/40 bg-gradient-to-br from-emerald-500/10 to-emerald-700/5'
      : 'border-white/10 bg-slate-950/55 hover:border-white/30 hover:bg-slate-950/70';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={isDiscovered ? {} : { scale: 1.02 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 250, damping: 22 }}
      aria-pressed={isActive}
      aria-label={`Principle ${principle.glyph} — ${principle.title}${
        isDiscovered ? ' (discovered)' : ''
      }`}
      className={`group relative flex h-full min-h-[160px] w-full flex-col justify-between overflow-hidden rounded-2xl border-2 p-4 text-left backdrop-blur-xl transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy sm:p-5 ${stateClasses}`}
    >
      {/* Top row: glyph + status pill */}
      <div className="flex items-start justify-between">
        <div className="font-mono text-xs tracking-widest text-slate-400">
          Principle
        </div>
        {isDiscovered ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-200">
            <Check />
            Unlocked
          </span>
        ) : isActive ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-coral/40 bg-brand-coral/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-orange-200">
            Open
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-300">
            <Lock />
            Locked
          </span>
        )}
      </div>

      {/* Big glyph */}
      <div
        className={`mt-2 font-extrabold leading-none tracking-tight transition-all sm:text-7xl ${
          isDiscovered ? 'text-emerald-200/70 text-6xl' : 'text-white text-7xl'
        }`}
      >
        {principle.glyph}
      </div>

      {/* Bottom row: title + arrow */}
      <div className="mt-4 flex items-end justify-between gap-2">
        <div className="text-sm font-semibold leading-tight text-white">
          {isDiscovered || isActive ? principle.title.replace(/\.$/, '') : 'Tap to open'}
        </div>
        {!isDiscovered && (
          <span
            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all ${
              isActive
                ? 'border-brand-coral/60 bg-brand-coral/20 text-orange-200'
                : 'border-white/15 bg-white/5 text-slate-300 group-hover:border-white/35 group-hover:text-white'
            }`}
            aria-hidden
          >
            <Arrow />
          </span>
        )}
      </div>

      {/* Index badge for visual rhythm */}
      <div className="pointer-events-none absolute -right-3 -top-3 select-none text-[120px] font-extrabold leading-none text-white/[0.025] sm:text-[140px]">
        {index + 1}
      </div>
    </motion.button>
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

function Lock() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-3 w-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}
