import type { ReactNode } from 'react';

type Props = {
  /** Top header / HUD — always full width. */
  header: ReactNode;
  /** Optional left rail. */
  left?: ReactNode;
  /** Center play / content area. */
  center: ReactNode;
  /** Optional right rail. */
  right?: ReactNode;
  /** Optional bottom bar. */
  footer?: ReactNode;
  /** Width cap. Default 3xl (1280px). */
  maxWidth?: 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | 'full';
};

/**
 * Full-bleed dashboard layout.
 *
 * IMPORTANT lessons from prior bugs:
 *   1. Grid columns are only declared when a rail is present. (fixed earlier)
 *   2. The body container must NOT use `items-start` outside grid mode —
 *      that aligned children to their intrinsic width and collapsed
 *      single-`center` screens to a left-aligned strip.
 *   3. The center section gets `w-full` explicitly so it always fills the
 *      track / container regardless of alignment.
 */
export function GameShell({
  header,
  left,
  center,
  right,
  footer,
  maxWidth = '3xl',
}: Props) {
  const widthCap =
    maxWidth === 'full'
      ? ''
      : maxWidth === '4xl'
        ? 'max-w-[1400px]'
        : maxWidth === '3xl'
          ? 'max-w-[1280px]'
          : maxWidth === '2xl'
            ? 'max-w-[1120px]'
            : maxWidth === 'xl'
              ? 'max-w-5xl'
              : 'max-w-4xl';

  const hasRail = Boolean(left || right);

  let bodyClasses = `mx-auto w-full ${widthCap} flex flex-col gap-4 p-4 sm:p-6`;
  if (left && right) {
    bodyClasses += ' lg:grid lg:grid-cols-[260px_minmax(0,1fr)_300px] lg:items-start lg:gap-6';
  } else if (left) {
    bodyClasses += ' lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-6';
  } else if (right) {
    bodyClasses += ' lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-6';
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className={`mx-auto w-full ${widthCap}`}>{header}</div>
      </header>

      <div className={bodyClasses}>
        {left && (
          <aside className={`order-2 lg:order-1 ${hasRail ? 'lg:sticky lg:top-[78px] lg:self-start' : ''}`}>
            {left}
          </aside>
        )}

        <section
          className={`order-1 w-full min-w-0 ${left ? 'lg:order-2' : ''}`}
        >
          {center}
        </section>

        {right && (
          <aside className="order-3 lg:sticky lg:top-[78px] lg:self-start">
            {right}
          </aside>
        )}
      </div>

      {footer && (
        <footer className="border-t border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className={`mx-auto w-full ${widthCap}`}>{footer}</div>
        </footer>
      )}
    </div>
  );
}
