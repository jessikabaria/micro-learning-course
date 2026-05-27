import { motion } from 'framer-motion';
import type { GameItem } from '../types/course';
import { principles } from '../data/courseContent';

type Props = {
  item: GameItem;
  /** When defined, the card is in resolved state and shows the verdict. */
  resolution?: 'strong' | 'risk' | null;
  /** Optional countdown 0..1 (1 = full time). */
  timeFraction?: number | null;
};

export function BehaviourCard({ item, resolution, timeFraction }: Props) {
  const principle = principles.find((p) => p.id === item.principleId);
  const tone =
    resolution === 'strong'
      ? 'border-emerald-400/60 ring-1 ring-emerald-400/40 shadow-emerald-400/20'
      : resolution === 'risk'
        ? 'border-rose-400/60 ring-1 ring-rose-400/40 shadow-rose-400/20'
        : 'border-white/10 shadow-black/40';

  return (
    <motion.article
      layout
      className={`relative overflow-hidden rounded-3xl border bg-gradient-to-br from-slate-950/85 via-slate-950/70 to-slate-900/70 px-6 py-7 shadow-2xl backdrop-blur-xl sm:px-9 sm:py-10 ${tone}`}
    >
      {/* Top meta row */}
      <div className="mb-4 flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-slate-400">
        <span>Signal</span>
        <span className="text-white/30">·</span>
        <span>{item.id.toUpperCase()}</span>
        {principle && (
          <>
            <span className="ml-auto text-white/30">{principle.glyph}</span>
            <span className="text-slate-300">{principle.title.replace(/\.$/, '')}</span>
          </>
        )}
      </div>

      <p className="text-2xl font-semibold leading-snug text-white sm:text-3xl">
        {item.text}
      </p>

      <div className="mt-6 text-xs text-slate-400">
        <DifficultyChip difficulty={item.difficulty} />
      </div>

      {/* Optional time bar */}
      {typeof timeFraction === 'number' && (
        <div className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-white/5">
          <div
            className="h-full bg-gradient-to-r from-brand-electric via-brand-magenta to-brand-coral transition-[width] duration-100 ease-linear"
            style={{ width: `${Math.max(0, Math.min(1, timeFraction)) * 100}%` }}
          />
        </div>
      )}
    </motion.article>
  );
}

function DifficultyChip({ difficulty }: { difficulty: GameItem['difficulty'] }) {
  const map: Record<GameItem['difficulty'], string> = {
    easy: 'Clear signal',
    medium: 'Needs a beat of thought',
    hard: 'Ambiguous · trust the principle',
  };
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] uppercase tracking-widest text-slate-300">
      <span className="h-1.5 w-1.5 rounded-full bg-brand-coral" aria-hidden />
      {map[difficulty]}
    </span>
  );
}
