import { motion } from 'framer-motion';
import type { GameItem } from '../types/course';

type Resolution = 'strong' | 'risk' | 'missed' | null;

type Props = {
  item: GameItem;
  /** Width of the play area in px. Used to set the entry x. */
  areaWidth: number;
  /** Vertical lane 0..1 inside the play area. */
  lane: number;
  /** End-to-end drift duration in seconds. */
  driftSeconds: number;
  /** Diameter in px. */
  size: number;
  focused: boolean;
  resolution: Resolution;
  onClick: () => void;
};

/**
 * A drifting behaviour bubble. Position uses absolute + a single linear
 * `x` target (right → left over driftSeconds). When `resolution` is set,
 * the drift target is replaced by a short "burst" animation so the
 * bubble freezes and pops in place instead of continuing to drift.
 */
export function Bubble({
  item,
  areaWidth,
  lane,
  driftSeconds,
  size,
  focused,
  resolution,
  onClick,
}: Props) {
  const tone =
    resolution === 'strong'
      ? 'border-emerald-300/90 bg-emerald-500/35 text-emerald-50 shadow-emerald-400/40'
      : resolution === 'risk'
        ? 'border-rose-300/90 bg-rose-500/35 text-rose-50 shadow-rose-400/40'
        : resolution === 'missed'
          ? 'border-amber-300/70 bg-amber-500/25 text-amber-100 shadow-amber-400/30'
          : focused
            ? 'border-brand-coral/80 bg-gradient-to-br from-brand-coral/25 via-brand-magenta/20 to-brand-electric/20 text-white shadow-[0_0_60px_-8px_rgba(255,107,44,0.7)]'
            : 'border-white/30 bg-slate-950/70 text-white shadow-black/40';

  const animateProps = resolution
    ? { scale: 1.18, opacity: 0 }
    : { x: -size, scale: 1, opacity: 1 };

  const transition = resolution
    ? { duration: 0.4, ease: 'easeOut' as const }
    : {
        x: { duration: driftSeconds, ease: 'linear' as const },
        scale: { duration: 0.3 },
        opacity: { duration: 0.3 },
      };

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ x: areaWidth, scale: 0.6, opacity: 0 }}
      animate={animateProps}
      transition={transition}
      style={{
        position: 'absolute',
        left: 0,
        top: `calc(${lane * 100}% - ${size / 2}px)`,
        width: size,
        height: size,
      }}
      className={`group flex select-none items-center justify-center rounded-full border-2 px-4 backdrop-blur-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy ${tone}`}
      aria-label={`Behaviour signal: ${item.text}`}
    >
      <span className="text-center text-sm font-semibold leading-snug sm:text-[15px]">
        {item.text}
      </span>
      {focused && !resolution && (
        <span
          className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border border-brand-coral/60 bg-brand-coral/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-orange-50"
          aria-hidden
        >
          Focused
        </span>
      )}
    </motion.button>
  );
}
