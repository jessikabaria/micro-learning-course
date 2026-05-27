import type { ReactNode } from 'react';

type Props = {
  /** Top header / HUD — full width on all breakpoints. */
  header: ReactNode;
  /** Left sidebar — collapses below the header on mobile. */
  left?: ReactNode;
  /** Center play / content area. */
  center: ReactNode;
  /** Right sidebar — score / streak / round progress. */
  right?: ReactNode;
  /** Optional bottom bar (controls, hints). */
  footer?: ReactNode;
};

/**
 * Full-bleed dashboard layout for game-like screens.
 *
 * Desktop (lg+):
 *   ┌────────────────────────────────────────┐
 *   │ header                                 │
 *   ├──────────┬───────────────┬─────────────┤
 *   │   left   │    center     │    right    │
 *   ├──────────┴───────────────┴─────────────┤
 *   │ footer                                 │
 *   └────────────────────────────────────────┘
 *
 * Mobile / tablet: stacked. Left sidebar appears collapsed (compact strip)
 * above center; right rail moves below center.
 */
export function GameShell({ header, left, center, right, footer }: Props) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur-xl sm:px-6">
        {header}
      </header>

      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 p-4 sm:p-6 lg:grid lg:grid-cols-[260px_minmax(0,1fr)_300px] lg:items-start lg:gap-6">
        {/* Left rail */}
        {left && (
          <aside className="order-2 lg:sticky lg:top-[78px] lg:order-1 lg:self-start">
            {left}
          </aside>
        )}

        {/* Center play area */}
        <section className="order-1 min-h-[420px] lg:order-2">
          {center}
        </section>

        {/* Right rail */}
        {right && (
          <aside className="order-3 lg:sticky lg:top-[78px] lg:self-start">
            {right}
          </aside>
        )}
      </div>

      {footer && (
        <footer className="border-t border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="mx-auto max-w-[1400px]">{footer}</div>
        </footer>
      )}
    </div>
  );
}
