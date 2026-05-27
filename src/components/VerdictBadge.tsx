import type { Verdict } from '../types/course';
import { VERDICTS } from '../data/verdicts';

type Props = {
  verdict: Verdict;
  size?: 'sm' | 'md';
};

export function VerdictBadge({ verdict, size = 'md' }: Props) {
  const meta = VERDICTS[verdict];
  const px = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold uppercase tracking-widest ${meta.className} ${px}`}
    >
      <Dot verdict={verdict} />
      {meta.label}
    </span>
  );
}

function Dot({ verdict }: { verdict: Verdict }) {
  const fill =
    verdict === 'strong'
      ? 'bg-emerald-300'
      : verdict === 'reasonable'
        ? 'bg-sky-300'
        : verdict === 'risky'
          ? 'bg-amber-300'
          : 'bg-rose-300';
  return <span className={`h-1.5 w-1.5 rounded-full ${fill}`} aria-hidden />;
}
