/**
 * ══════════════════════════════════════════════════════════════════════
 *   DOOR 2 PRINCIPLES — Source-of-truth principles content
 *
 *   Edit any string here to update the course copy. Save and the dev
 *   server hot-reloads. Round 1 scenarios live in `scenarios.ts`. Round 2
 *   bullets live in `gameItems.ts`. Round 3 portal signals live in
 *   `portalSignals.ts`. Round structure lives in `rounds.ts`. Action plan
 *   focus and barrier options live in `actionPlanOptions.ts`.
 *
 *   Note: Do NOT invent new Door 2 Principles. The four principles
 *   below come verbatim from Okta's Door 2 source content.
 * ══════════════════════════════════════════════════════════════════════
 */

import type { Principle } from '../types/course';

// ─── COURSE META ───────────────────────────────────────────────────────────
export const courseMeta = {
  title: 'Door 2 Principles',
  subtitle: 'A 5-minute behaviour-signal game.',
  durationMins: 5,
  intro:
    'Door 2 is about noticing the behaviour signals that move work forward — and the ones that quietly create drag, delay, or risk.',
  startCta: 'Start the briefing',
  resumeCta: 'Resume',
  restartCta: 'Restart',
};

// ─── PRINCIPLES ────────────────────────────────────────────────────────────
export const principles: Principle[] = [
  {
    id: 'raise-bar',
    title: 'Raise your own bar.',
    glyph: '01',
    tagline:
      'Choose ambition over comfort. Ask "what would great look like?" before "is this good enough?"',
    doMoreOf: [
      'Choose excellence over ease',
      'Set ambitious goals and own the outcomes',
      'Push for better quality, speed, and execution',
      'Take ownership beyond your immediate role',
    ],
    stop: [
      'Accepting "good enough" when you can see better',
      'Avoiding stretch work and hard problems',
      'Lowering standards to move faster',
      'Optimising for consensus over the better decision',
    ],
  },
  {
    id: 'turn-action',
    title: 'Turn action into traction.',
    glyph: '02',
    tagline:
      'Effort matters; output matters more. Focus on the right things and deliver concrete outcomes.',
    doMoreOf: [
      'Drive outcomes, not activity',
      'Align daily work to top company priorities',
      'Finish critical work — don\'t just start it',
      'Hold yourself accountable for delivering results',
    ],
    stop: [
      'Confusing busyness with impact',
      'Starting many things, finishing few',
      'Spending time on work that doesn\'t move us forward',
      'Optimising locally at the expense of company outcomes',
    ],
  },
  {
    id: 'thrive-change',
    title: 'Thrive in change.',
    glyph: '03',
    tagline:
      'During platform shifts, standing still is the biggest risk. Treat every change as a chance to improve.',
    doMoreOf: [
      'Challenge legacy thinking and ways of working',
      'Bring solutions, not just problems',
      'Experiment, iterate, and learn quickly',
      'Stay adaptable when priorities shift',
    ],
    stop: [
      'Defending legacy ways that no longer serve us',
      'Saying "this is how we\'ve always done it"',
      'Treating change as temporary disruption',
      'Waiting for permission to improve something',
    ],
  },
  {
    id: 'move-fast',
    title: 'Move fast. Simplify. Repeat.',
    glyph: '04',
    tagline:
      'Speed is not optional in the agentic era. Act with urgency and remove friction.',
    doMoreOf: [
      'Act with urgency and shorten timelines',
      'Simplify decisions, processes, and workflows',
      'Decide without waiting for perfect information',
      'Escalate blockers quickly',
    ],
    stop: [
      'Overanalysing or waiting for certainty',
      'Escalating every decision upward',
      'Prioritising perfection over progress',
      'Letting meetings replace action',
    ],
  },
];
