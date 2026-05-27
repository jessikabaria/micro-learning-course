/**
 * Round configuration. Edit `itemIds` to reshape any round.
 *
 * Round 1 — Signal Scanner: one card at a time. Difficulty ramps inside
 * the round (easier → ambiguous).
 *
 * Round 2 — Signal Burst: bubbles drift across the play area. Player routes
 * the focused (leftmost) bubble. More items, faster pace, mixed difficulty.
 */

import type { Round } from '../types/course';

export const rounds: Round[] = [
  {
    id: 'r1',
    title: 'Signal Scanner',
    description: 'Read one signal at a time. Strong reads build streaks.',
    mechanic: 'signal-scanner',
    itemIds: [
      // Easy → medium → hard inside the round
      'g-do-1',
      'g-stop-1',
      'g-do-2',
      'g-stop-3',
      'g-do-5',
      'g-stop-7',
    ],
  },
  {
    id: 'r2',
    title: 'Signal Burst',
    description: 'Bubbles drift in. Route the focused one before it slips by.',
    mechanic: 'signal-burst',
    itemIds: [
      'g-do-4',
      'g-stop-2',
      'g-do-9',
      'g-stop-4',
      'g-do-7',
      'g-stop-6',
      'g-do-6',
      'g-stop-9',
    ],
    driftSeconds: 12,
  },
];
