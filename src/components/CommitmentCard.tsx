import { motion } from 'framer-motion';
import { doMoreOptions, stopOptions } from '../data/reflection';
import { principles } from '../data/courseContent';

type Props = {
  doMoreOfId: string | null;
  stopId: string | null;
};

/**
 * A premium "I commit to..." card. Renders nothing if neither pick is set.
 */
export function CommitmentCard({ doMoreOfId, stopId }: Props) {
  const doOpt = doMoreOptions.find((o) => o.id === doMoreOfId) ?? null;
  const stopOpt = stopOptions.find((o) => o.id === stopId) ?? null;
  if (!doOpt && !stopOpt) return null;

  const principleFor = (id?: string) => principles.find((p) => p.id === id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="overflow-hidden rounded-2xl border border-white/15 bg-slate-950/70 backdrop-blur-xl shadow-2xl"
    >
      <div className="bg-gradient-to-r from-brand-electric/30 via-brand-magenta/30 to-brand-coral/30 px-5 py-3">
        <div className="text-[10px] font-bold uppercase tracking-widest text-white/90">
          My Door 2 commitment
        </div>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        {doOpt && (
          <div>
            <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-emerald-300">
              I will do more of
            </div>
            <p className="text-sm leading-relaxed text-white">{doOpt.label}</p>
            {principleFor(doOpt.principleId) && (
              <div className="mt-2 text-[10px] font-mono uppercase tracking-widest text-slate-400">
                {principleFor(doOpt.principleId)!.glyph} ·{' '}
                {principleFor(doOpt.principleId)!.title.replace(/\.$/, '')}
              </div>
            )}
          </div>
        )}
        {stopOpt && (
          <div>
            <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-rose-300">
              I will stop
            </div>
            <p className="text-sm leading-relaxed text-white">{stopOpt.label}</p>
            {principleFor(stopOpt.principleId) && (
              <div className="mt-2 text-[10px] font-mono uppercase tracking-widest text-slate-400">
                {principleFor(stopOpt.principleId)!.glyph} ·{' '}
                {principleFor(stopOpt.principleId)!.title.replace(/\.$/, '')}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
