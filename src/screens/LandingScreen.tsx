import { motion } from 'framer-motion';
import { Button } from '../components/Button';
import { SoundToggle } from '../components/SoundToggle';
import { courseMeta } from '../data/courseContent';
import { rounds } from '../data/rounds';

type Props = {
  hasResumableProgress: boolean;
  onStart: () => void;
  onResume: () => void;
};

export function LandingScreen({ hasResumableProgress, onStart, onResume }: Props) {
  return (
    <div className="min-h-dvh">
      {/* Sound toggle, top right */}
      <div className="absolute right-4 top-4 z-30 sm:right-6 sm:top-6">
        <SoundToggle />
      </div>

      <div className="mx-auto flex min-h-dvh w-full max-w-[1200px] flex-col items-start justify-center gap-10 px-6 py-12 sm:py-16 lg:flex-row lg:items-center lg:gap-16">
        {/* Left — title block */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:max-w-xl"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-slate-200 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-coral" aria-hidden />
            Interactive game · ~5 min
          </div>

          <h1 className="bg-gradient-to-r from-white via-white to-orange-200 bg-clip-text text-5xl font-extrabold leading-[1.05] tracking-tight text-transparent sm:text-6xl">
            {courseMeta.title}
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-300">
            Spot the signals. Build better judgement. Decide what to do more of and what to stop.
          </p>

          <div className="mt-9 flex flex-col items-start gap-3 sm:flex-row">
            {hasResumableProgress ? (
              <>
                <Button size="lg" onClick={onResume}>
                  {courseMeta.resumeCta}
                </Button>
                <Button size="lg" variant="secondary" onClick={onStart}>
                  Start over
                </Button>
              </>
            ) : (
              <Button size="lg" onClick={onStart}>
                Start game
              </Button>
            )}
          </div>
        </motion.div>

        {/* Right — three round previews */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="grid w-full gap-3 sm:grid-cols-3 lg:flex-1 lg:grid-cols-1 lg:max-w-sm"
        >
          {rounds.map((r, i) => (
            <RoundPreview key={r.id} index={i} title={r.title} description={r.description} />
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function RoundPreview({
  index,
  title,
  description,
}: {
  index: number;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-xl">
      <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-slate-400">
        Round 0{index + 1}
      </div>
      <div className="mt-1.5 text-base font-semibold text-white">{title}</div>
      <p className="mt-1 text-sm leading-relaxed text-slate-300">{description}</p>
    </div>
  );
}
