import { motion } from 'framer-motion';
import type { GameItem } from '../types/course';

type Props = {
  item: GameItem;
  /** Horizontal position 0..1, where 0 is far right (just spawned) and 1 is far left (about to expire). */
  progress: number;
  /** Vertical lane 0..1 within the play area. */
  lane: number;
  /** Visual diameter in px (responsive ranges set by caller via CSS too). */
  size: number;
  focused: boolean;
  resolution?: 'strong' | 'risk' | 'missed' | null;
  onClick: () => void;
};

/**
 * A floating behaviour bubble. Position is computed by the parent so the
 * bubble itself stays purely visual. The bubble is a real <button> for
 * keyboard accessibility, and shows short text inside.
 */
export function Bubble({
  item,
  progress,
  lane,
  size,
  focused,
  resolution,
  onClick,
}: Props) {
  // X: drift right → left across the play area
  const x = `calc(${(1 - progress) * 100}% - ${size / 2}px)`;
  // Y: lane lerped within the area minus the bubble height
  const y = `calc(${lane * 100}% - ${size / 2}px)`;

  const tone = resolution === 'strong'
    ? 'border-emerald-300/90 bg-emerald-500/30 text-emerald-50 shadow-emerald-400/40'
    : resolution === 'risk'
      ? 'border-rose-300/90 bg-rose-500/30 text-rose-50 shadow-rose-400/40'
      : resolution === 'missed'
        ? 'border-amber-300/70 bg-amber-500/20 text-amber-100 shadow-amber-400/30'
        : focused
          ? 'border-brand-coral/70 bg-gradient-to-br from-brand-coral/20 via-brand-magenta/15 to-brand-electric/15 text-white shadow-[0_0_50px_-10px_rgba(255,107,44,0.7)]'
          : 'border-white/25 bg-slate-950/65 text-white shadow-black/40';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{
        scale: 1,
        opacity: resolution === 'missed' ? 0.6 : 1,
        x,
        y,
      }}
      exit={{
        scale: resolution ? 1.3 : 0.4,
        opacity: 0,
        transition: { duration: 0.4 },
      }}
      transition={{ type: 'spring', stiffness: 70, damping: 18 }}
      style={{ width: size, height: size, position: 'absolute', left: 0, top: 0 }}
      className={`group flex select-none items-center justify-center rounded-full border-2 px-3 backdrop-blur-xl transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy ${tone}`}
      aria-label={`Behaviour signal: ${item.text}`}
    >
      <span className="line-clamp-4 text-center text-[11px] font-semibold leading-snug sm:text-xs">
        {item.text}
      </span>
      {focused && !resolution && (
        <span
          className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 rounded-full border border-brand-coral/60 bg-brand-coral/30 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-orange-100"
          aria-hidden
        >
          Focused
        </span>
      )}
    </motion.button>
  );
}
