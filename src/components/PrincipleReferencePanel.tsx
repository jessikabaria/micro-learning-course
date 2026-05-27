import { principles } from '../data/courseContent';
import type { PrincipleId } from '../types/course';

type Props = {
  /** When provided, that principle is visually emphasised (e.g. last item's principle). */
  highlightId?: PrincipleId | null;
  /** Optional eyebrow above the principle list. */
  caption?: string;
};

/**
 * Compact principle reference for the left rail. Always visible while
 * the learner is in the briefing/tutorial/game so the principles stay in
 * frame as they classify behaviours.
 */
export function PrincipleReferencePanel({ highlightId, caption }: Props) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-300">
          Door 2 Principles
        </div>
      </div>
      {caption && (
        <p className="mb-3 text-xs leading-relaxed text-slate-400">{caption}</p>
      )}
      <ul className="space-y-2">
        {principles.map((p) => {
          const active = highlightId === p.id;
          return (
            <li
              key={p.id}
              className={`rounded-xl border p-2.5 transition-all ${
                active
                  ? 'border-brand-coral/50 bg-brand-coral/10'
                  : 'border-white/10 bg-white/5'
              }`}
            >
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[10px] tracking-widest text-slate-400">
                  {p.glyph}
                </span>
                <span className="text-xs font-semibold leading-snug text-white">
                  {p.title.replace(/\.$/, '')}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] uppercase tracking-widest">
        <div className="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-1.5 text-emerald-200">
          <div className="font-bold">Do more of</div>
          <div className="mt-0.5 normal-case tracking-normal text-emerald-100/80">
            Creates momentum
          </div>
        </div>
        <div className="rounded-md border border-rose-400/30 bg-rose-500/10 px-2 py-1.5 text-rose-200">
          <div className="font-bold">Stop</div>
          <div className="mt-0.5 normal-case tracking-normal text-rose-100/80">
            Creates drag or risk
          </div>
        </div>
      </div>
    </div>
  );
}
