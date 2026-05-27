import { useMemo } from 'react';
import { rounds } from '../data/rounds';
import { findItem } from '../data/lookup';
import { principles } from '../data/courseContent';
import type { PrincipleId, RoundMechanic } from '../types/course';
import type { Progress } from './useProgress';

/**
 * Reads the persisted round results and derives a useful, compact analysis
 * for the Debrief and Action Plan screens. No external calls; all logic
 * is local and editable.
 */

export type PrincipleStat = {
  id: PrincipleId;
  title: string;
  attempted: number;
  correct: number;
  pct: number;
};

export type RoundInsight = {
  roundId: string;
  title: string;
  mechanic: RoundMechanic;
  correct: number;
  attempted: number;
  pct: number;
  /** One short human sentence interpreting the score. */
  insight: string;
};

export type PerformanceAnalysis = {
  totalCorrect: number;
  totalAttempted: number;
  totalScore: number;
  bestStreak: number;
  /** Strong-rate across all rounds, 0..1. */
  judgementPct: number;
  /** Single-line summary based on actual results. */
  summary: string;
  strengths: string[];
  sharpen: string[];
  rounds: RoundInsight[];
  /** Door 2 principle the learner read most reliably. */
  strongestPrinciple: PrincipleStat | null;
  /** Door 2 principle most often missed or partial. */
  weakestPrinciple: PrincipleStat | null;
  /** Round 3 specific verdict counts. */
  portals: { strong: number; partial: number; missed: number; played: number };
};

export function usePerformanceAnalysis(progress: Progress): PerformanceAnalysis {
  return useMemo(() => analyse(progress), [progress]);
}

// ─── Implementation ────────────────────────────────────────────────────────

function analyse(progress: Progress): PerformanceAnalysis {
  let totalCorrect = 0;
  let totalAttempted = 0;
  let totalScore = 0;
  let bestStreak = 0;

  // Per-principle stats
  const principleStats = new Map<PrincipleId, PrincipleStat>(
    principles.map((p) => [
      p.id,
      { id: p.id, title: p.title.replace(/\.$/, ''), attempted: 0, correct: 0, pct: 0 },
    ]),
  );

  // Per-round insight buckets
  const rndInsights: RoundInsight[] = [];

  // Round 3 verdict counts
  const portals = { strong: 0, partial: 0, missed: 0, played: 0 };

  // Direction-specific stats — useful for the strengths/sharpen bullets.
  let doMoreCorrect = 0;
  let doMoreAttempted = 0;
  let stopCorrect = 0;
  let stopAttempted = 0;

  rounds.forEach((round) => {
    const r = progress.roundResults[round.id];
    if (!r) return;

    const correct = r.results.filter((x) => x.correct).length;
    const attempted = r.results.length;
    totalCorrect += correct;
    totalAttempted += attempted;
    totalScore += r.score;
    bestStreak = Math.max(bestStreak, r.bestStreak);

    rndInsights.push({
      roundId: round.id,
      title: round.title,
      mechanic: round.mechanic,
      correct,
      attempted,
      pct: attempted === 0 ? 0 : correct / attempted,
      insight: roundInsightFor(round.mechanic, correct, attempted, r.results),
    });

    r.results.forEach((res) => {
      const item = findItem(res.itemId);
      if (item) {
        const stat = principleStats.get(item.principleId);
        if (stat) {
          stat.attempted += 1;
          if (res.correct) stat.correct += 1;
        }
        if (item.category === 'doMoreOf') {
          doMoreAttempted += 1;
          if (res.correct) doMoreCorrect += 1;
        } else {
          stopAttempted += 1;
          if (res.correct) stopCorrect += 1;
        }
      }
      if (round.mechanic === 'principle-portals') {
        portals.played += 1;
        if (res.verdict === 'strong') portals.strong += 1;
        else if (res.verdict === 'partial') portals.partial += 1;
        else if (res.verdict === 'missed') portals.missed += 1;
        else if (res.correct) portals.strong += 1;
        else portals.missed += 1;
      }
    });
  });

  // Compute pct per principle and pick winners
  const principleArr = Array.from(principleStats.values()).map((s) => ({
    ...s,
    pct: s.attempted === 0 ? 0 : s.correct / s.attempted,
  }));
  const eligible = principleArr.filter((s) => s.attempted >= 2);
  const strongestPrinciple =
    eligible.length === 0
      ? null
      : eligible.reduce((a, b) => (b.pct > a.pct ? b : a));
  const weakestPrinciple =
    eligible.length === 0
      ? null
      : eligible.reduce((a, b) => (b.pct < a.pct ? b : a));

  const judgementPct = totalAttempted === 0 ? 0 : totalCorrect / totalAttempted;
  const doMorePct =
    doMoreAttempted === 0 ? 0 : doMoreCorrect / doMoreAttempted;
  const stopPct = stopAttempted === 0 ? 0 : stopCorrect / stopAttempted;
  const portalStrongPct =
    portals.played === 0 ? 0 : portals.strong / portals.played;

  // ─── Strengths bullets (max 3) ────────────────────────────────────
  const strengths: string[] = [];
  if (doMorePct >= 0.7) {
    strengths.push('You recognised behaviours that build momentum.');
  }
  if (stopPct >= 0.7) {
    strengths.push('You spotted drag and risk before they escalated.');
  }
  const r2 = rndInsights.find((r) => r.mechanic === 'signal-burst');
  if (r2 && r2.pct >= 0.7) {
    strengths.push('You held your read under pressure.');
  }
  if (portalStrongPct >= 0.5) {
    strengths.push('You connected behaviours to the right principle.');
  }
  if (strongestPrinciple && strongestPrinciple.pct >= 0.7) {
    strengths.push(
      `You read "${strongestPrinciple.title}" especially well.`,
    );
  }
  // Fallback if nothing crossed thresholds
  if (strengths.length === 0) {
    strengths.push('You stayed in the game and worked through every round.');
  }

  // ─── Sharpen bullets (max 3) ──────────────────────────────────────
  const sharpen: string[] = [];
  if (doMorePct < 0.6 && doMoreAttempted > 0) {
    sharpen.push('Look for behaviours that build momentum, not just the absence of drag.');
  }
  if (stopPct < 0.6 && stopAttempted > 0) {
    sharpen.push('Catch behaviours that quietly create drag earlier.');
  }
  if (r2 && r2.pct < 0.6) {
    sharpen.push('Slow down for a beat under pressure — the wording can mislead.');
  }
  if (portals.played > 0 && portalStrongPct < 0.5) {
    sharpen.push('Read the principle behind the behaviour, not just whether it feels positive.');
  }
  if (weakestPrinciple && weakestPrinciple.pct < 0.6 && weakestPrinciple.attempted >= 2) {
    sharpen.push(`Re-read the "Stop" list for "${weakestPrinciple.title}" — that is your early-warning list.`);
  }
  if (sharpen.length === 0) {
    sharpen.push('Keep applying these reads in real meetings — that is where the bar moves.');
  }

  // ─── Summary ──────────────────────────────────────────────────────
  const summary = summaryFor({
    judgementPct,
    portals,
    portalStrongPct,
    doMorePct,
    stopPct,
    strongest: strongestPrinciple,
    weakest: weakestPrinciple,
  });

  return {
    totalCorrect,
    totalAttempted,
    totalScore,
    bestStreak,
    judgementPct,
    summary,
    strengths: strengths.slice(0, 3),
    sharpen: sharpen.slice(0, 3),
    rounds: rndInsights,
    strongestPrinciple,
    weakestPrinciple,
    portals,
  };
}

function roundInsightFor(
  mechanic: RoundMechanic,
  correct: number,
  attempted: number,
  results: { verdict?: 'strong' | 'partial' | 'missed' }[],
): string {
  if (attempted === 0) return 'Round not completed.';
  const pct = correct / attempted;
  if (mechanic === 'scenario-scanner') {
    if (pct >= 0.85) return 'Comfortable with single-card reads — strong baseline judgement.';
    if (pct >= 0.5) return 'Most reads landed; watch for the nuanced cases at the end of the round.';
    return 'Single-card reads need another pass — the obvious wording is not always the answer.';
  }
  if (mechanic === 'signal-burst') {
    if (pct >= 0.85) return 'Steady under bubble pressure — speed and judgement together.';
    if (pct >= 0.5) return 'Good pace; one or two slipped past — slow down for a beat when in doubt.';
    return 'Pressure caused some misses — pre-decide your default when you are uncertain.';
  }
  // principle-portals
  const strong = results.filter((r) => r.verdict === 'strong').length;
  const partial = results.filter((r) => r.verdict === 'partial').length;
  const partialPct = attempted === 0 ? 0 : partial / attempted;
  if (pct >= 0.6) return 'Strong on connecting behaviour to principle — the deeper reads are landing.';
  if (partialPct >= 0.4)
    return `${partial} partial reads — usually right action, principle link needs another look.`;
  if (strong >= 1)
    return 'A mixed run on the toughest round — the principle link is the next layer to unlock.';
  return 'The principle link is the work — try the round again with the principle in mind.';
}

function summaryFor(input: {
  judgementPct: number;
  portals: { strong: number; partial: number; missed: number; played: number };
  portalStrongPct: number;
  doMorePct: number;
  stopPct: number;
  strongest: PrincipleStat | null;
  weakest: PrincipleStat | null;
}): string {
  if (input.judgementPct >= 0.85) {
    return 'Sharp reads across the rounds. You are operating at the bar Door 2 expects.';
  }
  if (input.portals.played > 0 && input.portalStrongPct < 0.4) {
    return 'You read the action well, but the principle link is the next layer to develop.';
  }
  if (input.doMorePct >= 0.7 && input.stopPct < 0.6) {
    return 'You spotted what to amplify; catching what to stop is where to lean in.';
  }
  if (input.stopPct >= 0.7 && input.doMorePct < 0.6) {
    return 'Strong on clearing drag; the next move is recognising momentum signals to boost.';
  }
  if (input.weakest && input.weakest.pct < 0.5 && input.weakest.attempted >= 2) {
    return `Solid overall, with a clear focus area: "${input.weakest.title}" is the principle most worth practising.`;
  }
  return 'A balanced run with room to sharpen — the games show real judgement growth on a second pass.';
}
