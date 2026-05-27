import { SoundToggle } from './SoundToggle';

type Props = {
  /** Phase label, e.g. "Briefing", "Round 2 — Under pressure". */
  phaseLabel: string;
  /** Optional secondary label, e.g. round meta. */
  context?: string;
  onRestart?: () => void;
};

/**
 * Top header bar. Always full width. Contains:
 *   - course mark + phase label
 *   - phase context (right-aligned on desktop, second row on mobile)
 *   - sound toggle + restart
 */
export function HUD({ phaseLabel, context, onRestart }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <Mark />
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Door 2 Principles
          </div>
          <div className="truncate text-sm font-semibold text-white">
            {phaseLabel}
          </div>
        </div>
      </div>

      {context && (
        <div className="hidden items-center gap-2 truncate rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 sm:flex">
          {context}
        </div>
      )}

      <div className="flex items-center gap-2 sm:ml-auto">
        <SoundToggle />
        {onRestart && (
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/50 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition-all hover:border-white/30 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
            aria-label="Restart course"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <polyline points="3 4 3 10 9 10" />
            </svg>
            Restart
          </button>
        )}
      </div>

      {context && (
        <div className="flex items-center gap-2 truncate rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 sm:hidden">
          {context}
        </div>
      )}
    </div>
  );
}

function Mark() {
  return (
    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-electric via-brand-magenta to-brand-coral text-xs font-extrabold text-white shadow-lg shadow-brand-magenta/20">
      D2
    </div>
  );
}
