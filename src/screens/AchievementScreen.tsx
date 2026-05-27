import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { GameShell } from '../components/GameShell';
import { HUD } from '../components/HUD';
import { Button } from '../components/Button';
import { rounds } from '../data/rounds';
import { useSound } from '../hooks/useSound';
import type { Progress } from '../hooks/useProgress';

type Props = {
  progress: Progress;
  onRestart: () => void;
};

function tier(strong: number, total: number) {
  if (total === 0) return 'Door 2 Recruit';
  const pct = strong / total;
  if (pct >= 0.85) return 'Door 2 Operator';
  if (pct >= 0.6) return 'Door 2 Builder';
  if (pct >= 0.35) return 'Door 2 Apprentice';
  return 'Door 2 Recruit';
}

export function AchievementScreen({ progress, onRestart }: Props) {
  const sound = useSound();

  const summary = useMemo(() => {
    let strong = 0;
    let bestStreak = 0;
    let totalScore = 0;
    let totalItems = 0;

    rounds.forEach((round) => {
      const r = progress.roundResults[round.id];
      if (!r) return;
      totalScore += r.score;
      bestStreak = Math.max(bestStreak, r.bestStreak);
      r.results.forEach((res) => {
        totalItems += 1;
        if (res.correct) strong += 1;
      });
    });

    return { strong, bestStreak, totalScore, totalItems };
  }, [progress.roundResults]);

  const tierName = tier(summary.strong, summary.totalItems);
  const judgementPct =
    summary.totalItems === 0 ? 0 : Math.round((summary.strong / summary.totalItems) * 100);

  // Was the plan ready when they reached this screen? Soft signal.
  const planReady =
    progress.actionPlan.role.trim().length > 0 &&
    progress.actionPlan.situation.trim().length > 0;

  useEffect(() => {
    sound.play('finish');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <GameShell
      maxWidth="3xl"
      header={<HUD phaseLabel="Mission complete" context="Replay any time" />}
      center={
        <div className="mx-auto w-full max-w-3xl space-y-6">
          {/* Hero — badge + tier */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0, rotate: -4 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 16 }}
            className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-950/65 p-6 text-center backdrop-blur-xl shadow-2xl sm:p-8"
          >
            <Confetti />
            <div className="mx-auto h-28 w-28">
              <Badge />
            </div>
            <div className="mt-3 inline-block rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-slate-200">
              Tier
            </div>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {tierName}
            </h1>
          </motion.div>

          {/* Stat tiles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Tile
              label="Total score"
              value={`${summary.totalScore}`}
              accent="text-white"
            />
            <Tile
              label="Judgement"
              value={`${judgementPct}%`}
              accent="text-brand-coral"
            />
            <Tile
              label="Strong reads"
              value={`${summary.strong}`}
              accent="text-emerald-300"
            />
            <Tile
              label="Best streak"
              value={`${summary.bestStreak}`}
              accent="text-white"
            />
          </div>

          {/* Per-round bars */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-5 backdrop-blur-xl">
            <div className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-300">
              Round results
            </div>
            <ul className="space-y-3">
              {rounds.map((round, i) => {
                const r = progress.roundResults[round.id];
                const correct = r ? r.results.filter((x) => x.correct).length : 0;
                const items = r ? r.results.length : round.itemIds.length;
                const pct = items === 0 ? 0 : (correct / items) * 100;
                return (
                  <li key={round.id} className="flex items-center gap-3">
                    <div className="w-32 shrink-0 sm:w-40">
                      <div className="text-[10px] font-mono tracking-widest text-slate-400">
                        Round 0{i + 1}
                      </div>
                      <div className="text-sm font-semibold text-white">
                        {round.title}
                      </div>
                    </div>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-electric via-brand-magenta to-brand-coral"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-14 shrink-0 text-right text-xs tabular-nums text-slate-300">
                      {correct} / {items}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Action plan reminder */}
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-brand-electric/10 via-brand-magenta/10 to-brand-coral/10 p-5 backdrop-blur-xl sm:p-6">
            <div className="text-[10px] font-bold uppercase tracking-widest text-brand-coral">
              30-day plan
            </div>
            <p className="mt-1 text-base leading-relaxed text-white sm:text-lg">
              {planReady
                ? 'Your Gemini prompt is built from your run. If you copied it, paste it into Gemini to generate your plan.'
                : 'Build your 30-day plan any time — it pulls from your run automatically.'}
            </p>
          </div>

          <div className="flex justify-center">
            <Button
              size="lg"
              variant="secondary"
              onClick={() => {
                sound.play('click');
                onRestart();
              }}
            >
              Run it back
            </Button>
          </div>
        </div>
      }
    />
  );
}

function Tile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-xl">
      <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </div>
      <div className={`mt-1 text-3xl font-extrabold tabular-nums ${accent}`}>
        {value}
      </div>
    </div>
  );
}

function Badge() {
  return (
    <svg viewBox="0 0 160 160" className="h-full w-full drop-shadow-2xl" aria-hidden>
      <defs>
        <linearGradient id="badgeFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1238FF" />
          <stop offset="55%" stopColor="#7E22CE" />
          <stop offset="100%" stopColor="#FF6B2C" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="80" r="60" fill="url(#badgeFill)" />
      <circle
        cx="80"
        cy="80"
        r="60"
        fill="none"
        stroke="white"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
      <circle
        cx="80"
        cy="80"
        r="50"
        fill="none"
        stroke="white"
        strokeOpacity="0.55"
        strokeWidth="1.5"
        strokeDasharray="2 4"
      />
      <text
        x="80"
        y="74"
        textAnchor="middle"
        fontSize="28"
        fontWeight="800"
        fill="white"
        fontFamily="system-ui"
      >
        D2
      </text>
      <text
        x="80"
        y="94"
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        letterSpacing="2"
        fill="white"
        fillOpacity="0.85"
        fontFamily="system-ui"
      >
        PRINCIPLES
      </text>
    </svg>
  );
}

function Confetti() {
  const pieces = Array.from({ length: 14 });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((_, i) => {
        const left = (i / pieces.length) * 100;
        const colors = ['#FF6B2C', '#1238FF', '#7E22CE', '#1D4ED8', '#ffffff'];
        const color = colors[i % colors.length];
        const delay = (i % 6) * 120;
        const duration = 1800 + (i % 5) * 250;
        return (
          <span
            key={i}
            className="absolute top-0 h-1.5 w-1.5 rounded-sm motion-reduce:hidden"
            style={{
              left: `${left}%`,
              background: color,
              animation: `confetti-fall ${duration}ms ease-in ${delay}ms forwards`,
              transform: `rotate(${(i * 31) % 360}deg)`,
              opacity: 0,
            }}
          />
        );
      })}
      <style>{`
        @keyframes confetti-fall {
          0% { opacity: 0; transform: translate3d(0, -10px, 0) rotate(0); }
          10% { opacity: 1; }
          100% { opacity: 0; transform: translate3d(0, 280px, 0) rotate(540deg); }
        }
      `}</style>
    </div>
  );
}
