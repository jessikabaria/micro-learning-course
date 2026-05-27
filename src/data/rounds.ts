/**
 * 3 rounds. Each maps to a different mechanic implemented in a screen file.
 */

import type { Round } from '../types/course';

export const rounds: Round[] = [
  {
    id: 'r1',
    title: 'Scenario Signal Scanner',
    description: 'Watch the moment, read the behaviour. Route it to Do more of or Stop.',
    mechanic: 'scenario-scanner',
    itemIds: ['s1', 's2', 's3', 's4', 's5', 's6'],
  },
  {
    id: 'r2',
    title: 'Signal Burst',
    description: 'Behaviour bubbles drift in. Burst the focused one before it slips by.',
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
    driftSeconds: 16,
  },
  {
    id: 'r3',
    title: 'Principle Portals',
    description: 'Route each signal to the right principle, then Boost it or Clear it.',
    mechanic: 'principle-portals',
    itemIds: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'],
  },
];
