/**
 * Round 1 — Scenario Signal Scanner.
 *
 * Six short workplace scenes. Each describes a behaviour observed in a team.
 * The learner classifies the behaviour as "Do more of" or "Stop".
 *
 * Authoring rules:
 *   - 1–2 sentences, similar in length across all items.
 *   - No company-specific or operational detail.
 *   - No "always", "never", "ignore", "do nothing".
 *   - Difficulty ramps: 2 simple → 2 moderate → 2 nuanced.
 *   - Roughly half "doMoreOf", half "stop".
 */

import type { Scenario } from '../types/course';

export const scenarios: Scenario[] = [
  // ── Simple ─────────────────────────────────────────────────────────────
  {
    id: 's1',
    text: 'A team member pauses before starting and asks what outcome matters most.',
    category: 'doMoreOf',
    principleId: 'turn-action',
    difficulty: 'easy',
    feedback: 'Outcome first means the work lands on target the first time.',
  },
  {
    id: 's2',
    text: 'A group keeps working from an old plan even after the goal has changed.',
    category: 'stop',
    principleId: 'thrive-change',
    difficulty: 'easy',
    feedback: 'Old plans waste effort the moment the goal shifts.',
  },

  // ── Moderate ───────────────────────────────────────────────────────────
  {
    id: 's3',
    text: 'A teammate shares a risk early, before anyone has asked about it.',
    category: 'doMoreOf',
    principleId: 'thrive-change',
    difficulty: 'medium',
    feedback: 'Early risk surfacing keeps options open for the team.',
  },
  {
    id: 's4',
    text: 'A decision is treated as agreed simply because nobody objected in the meeting.',
    category: 'stop',
    principleId: 'move-fast',
    difficulty: 'medium',
    feedback: 'Silence often hides a concern that returns later, more expensively.',
  },

  // ── Nuanced ────────────────────────────────────────────────────────────
  {
    id: 's5',
    text: 'A manager invests an hour making sure two leads understand the same trade-offs.',
    category: 'doMoreOf',
    principleId: 'turn-action',
    difficulty: 'hard',
    feedback: 'Aligned trade-offs save days of rework downstream.',
  },
  {
    id: 's6',
    text: 'A weekly process is repeated even though the situation it was built for is over.',
    category: 'stop',
    principleId: 'thrive-change',
    difficulty: 'hard',
    feedback: 'A process that outlived its purpose is a tax the team keeps paying.',
  },
];
