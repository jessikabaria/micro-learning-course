import type { SignalCategory } from '../types/course';

type Props = {
  category: SignalCategory;
  shortcutHint: string;
  /** Triggers classification. */
  onActivate: () => void;
  disabled?: boolean;
  /** When true, the zone glows (e.g. tutorial highlight). */
  highlighted?: boolean;
};

const config: Record<
  SignalCategory,
  { label: string; sublabel: string; baseClass: string; activeClass: string }
> = {
  doMoreOf: {
    label: 'Do more of',
    sublabel: 'Boost this signal',
    baseClass:
      'border-emerald-400/40 bg-gradient-to-br from-emerald-500/15 via-emerald-500/10 to-emerald-700/10 hover:from-emerald-500/25 hover:via-emerald-500/15 hover:border-emerald-400/60 text-emerald-100',
    activeClass:
      'ring-2 ring-emerald-400/60 shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)]',
  },
  stop: {
    label: 'Stop',
    sublabel: 'Clear this signal',
    baseClass:
      'border-rose-400/40 bg-gradient-to-br from-rose-500/15 via-rose-500/10 to-rose-700/10 hover:from-rose-500/25 hover:via-rose-500/15 hover:border-rose-400/60 text-rose-100',
    activeClass:
      'ring-2 ring-rose-400/60 shadow-[0_0_40px_-10px_rgba(244,63,94,0.5)]',
  },
};

export function ZoneTarget({
  category,
  shortcutHint,
  onActivate,
  disabled,
  highlighted,
}: Props) {
  const c = config[category];
  return (
    <button
      type="button"
      onClick={onActivate}
      disabled={disabled}
      aria-label={`${c.label} — ${c.sublabel} (${shortcutHint})`}
      className={`group relative flex h-full min-h-[120px] w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 px-5 py-7 text-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy disabled:opacity-40 ${c.baseClass} ${highlighted ? c.activeClass : ''}`}
    >
      <ArrowGlyph category={category} />
      <div className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
        {c.label}
      </div>
      <div className="text-xs uppercase tracking-widest opacity-80">
        {c.sublabel}
      </div>
      <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/40 px-2 py-0.5 text-[10px] tracking-widest text-slate-300">
        {shortcutHint}
      </div>
    </button>
  );
}

function ArrowGlyph({ category }: { category: SignalCategory }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-7 w-7 opacity-90"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {category === 'doMoreOf' ? (
        <>
          <line x1="20" y1="12" x2="4" y2="12" />
          <polyline points="10 6 4 12 10 18" />
        </>
      ) : (
        <>
          <line x1="4" y1="12" x2="20" y2="12" />
          <polyline points="14 6 20 12 14 18" />
        </>
      )}
    </svg>
  );
}
