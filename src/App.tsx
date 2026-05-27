import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AuroraBackground } from './components/AuroraBackground';
import { LandingScreen } from './screens/LandingScreen';
import { PrincipleDiscoveryScreen } from './screens/PrincipleDiscoveryScreen';
import { GameScreen } from './screens/GameScreen';
import { SignalBurstScreen } from './screens/SignalBurstScreen';
import { DebriefScreen } from './screens/DebriefScreen';
import { AchievementScreen } from './screens/AchievementScreen';
import { rounds } from './data/rounds';
import { useProgress } from './hooks/useProgress';
import type { PrincipleId } from './types/course';

/**
 * Course flow:
 *   landing → discovery → round 0 (Signal Scanner)
 *           → round 1 (Signal Burst) → debrief → achievement
 *
 * Each round screen is selected by `round.mechanic`.
 */
export default function App() {
  const {
    progress,
    setPhase,
    recordPrincipleDiscovered,
    recordRoundResult,
    setReflection,
    completeCourse,
    reset,
    hasResumableProgress,
  } = useProgress();

  const phase = progress.phase;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [phase]);

  const startFresh = () => {
    reset();
    setTimeout(() => setPhase({ kind: 'discovery' }), 0);
  };

  const resume = () => {
    if (phase.kind === 'landing' || phase.kind === 'achievement') {
      setPhase({ kind: 'discovery' });
    }
  };

  const restartFromAnywhere = () => {
    if (typeof window !== 'undefined' && !window.confirm('Restart the game? Your progress will be cleared.')) {
      return;
    }
    reset();
    setTimeout(() => setPhase({ kind: 'landing' }), 0);
  };

  const renderScreen = () => {
    switch (phase.kind) {
      case 'landing':
        return (
          <LandingScreen
            key="landing"
            hasResumableProgress={hasResumableProgress}
            onStart={startFresh}
            onResume={resume}
          />
        );

      case 'discovery':
        return (
          <PrincipleDiscoveryScreen
            key="discovery"
            discoveredIds={progress.discoveredPrincipleIds}
            onDiscover={(id: PrincipleId) => recordPrincipleDiscovered(id)}
            onContinue={() => setPhase({ kind: 'game', roundIndex: 0 })}
            onRestart={restartFromAnywhere}
          />
        );

      case 'game': {
        const round = rounds[phase.roundIndex];
        const advance = () => {
          const next = phase.roundIndex + 1;
          if (next < rounds.length) {
            setPhase({ kind: 'game', roundIndex: next });
          } else {
            setPhase({ kind: 'debrief' });
          }
        };
        if (round.mechanic === 'signal-burst') {
          return (
            <SignalBurstScreen
              key={`burst-${phase.roundIndex}`}
              roundIndex={phase.roundIndex}
              totalRounds={rounds.length}
              onRoundComplete={recordRoundResult}
              onAdvance={advance}
              onRestart={restartFromAnywhere}
            />
          );
        }
        return (
          <GameScreen
            key={`scanner-${phase.roundIndex}`}
            roundIndex={phase.roundIndex}
            totalRounds={rounds.length}
            onRoundComplete={recordRoundResult}
            onAdvance={advance}
            onRestart={restartFromAnywhere}
          />
        );
      }

      case 'debrief':
        return (
          <DebriefScreen
            key="debrief"
            progress={progress}
            picks={progress.reflection}
            onPick={setReflection}
            onContinue={() => completeCourse()}
            onRestart={restartFromAnywhere}
          />
        );

      case 'achievement':
        return (
          <AchievementScreen
            key="achievement"
            progress={progress}
            reflection={progress.reflection}
            onRestart={() => {
              reset();
              setTimeout(() => setPhase({ kind: 'landing' }), 0);
            }}
          />
        );
    }
  };

  return (
    <>
      <AuroraBackground />
      <main className="relative min-h-dvh">
        <AnimatePresence mode="wait">{renderScreen()}</AnimatePresence>
      </main>
    </>
  );
}
