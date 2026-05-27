import { motion } from 'framer-motion';
import { Button } from '../components/Button';
import { SoundToggle } from '../components/SoundToggle';
import { courseMeta, principles } from '../data/courseContent';
import { rounds } from '../data/rounds';
import { gameItems } from '../data/gameItems';

type Props = {
  hasResumableProgress: boolean;
  onStart: () => void;
  onResume: () => void;
};

export function LandingScreen({ hasResumableProgress, onStart, onResume }: Props) {
  return (
    <div className="min-h-dvh">
      {/* Top bar — sound toggle reachable from the landing */}
      <div className="absolute right-4 top-4 z-30 sm:right-6 sm:top-6">
        <SoundToggle />
      </div>

      <div className="mx-auto grid w-full max-w-[1400px] gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)] lg:items-center">
        {/* Left — title + framing */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-slate-200 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-coral" aria-hidden />
            Game-based micro-learning · ~{courseMeta.durationMins} min
          </div>

          <h1 className="bg-gradient-to-r from-white via-white to-orange-200 bg-clip-text text-5xl font-extrabold leading-[1.05] tracking-tight text-transparent sm:text-6xl xl:text-7xl">
            {courseMeta.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {courseMeta.intro}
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
                {courseMeta.startCta}
              </Button>
            )}
          </div>

          <p className="mt-8 max-w-md text-xs leading-relaxed text-slate-400">
            Briefing · Tutorial · {rounds.length} rounds · Debrief · Achievement.
            Keyboard, click, or tap. Optional audio narration off until you toggle it.
          </p>
        </motion.div>

        {/* Right — game preview tiles (the four principles + signal counts) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="space-y-4"
        >
          <div className="rounded-3xl border border-white/10 bg-slate-950/55 p-5 backdrop-blur-xl shadow-2xl sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-300">
                What you will play
              </div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                {gameItems.length} signals
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {principles.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-3"
                >
                  <div className="font-mono text-[10px] tracking-widest text-slate-400">
                    Principle {p.glyph}
                  </div>
                  <div className="mt-1 text-xs font-semibold leading-tight text-white">
                    {p.title.replace(/\.$/, '')}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] uppercase tracking-widest">
              <div className="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-1.5 text-emerald-200">
                <div className="font-bold">Do more of</div>
                <div className="mt-0.5 normal-case tracking-normal text-emerald-100/80">
                  Boost momentum signals
                </div>
              </div>
              <div className="rounded-md border border-rose-400/30 bg-rose-500/10 px-2 py-1.5 text-rose-200">
                <div className="font-bold">Stop</div>
                <div className="mt-0.5 normal-case tracking-normal text-rose-100/80">
                  Clear drag and risk
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {rounds.map((r, i) => (
              <div
                key={r.id}
                className="rounded-2xl border border-white/10 bg-slate-950/45 p-3 backdrop-blur"
              >
                <div className="text-[10px] font-mono tracking-widest text-slate-400">
                  Round 0{i + 1}
                </div>
                <div className="mt-1 text-xs font-semibold leading-tight text-white">
                  {r.title}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
