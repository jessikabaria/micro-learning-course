/**
 * Reflection options.
 *
 * The final reflection asks learners to commit to one behaviour to do
 * more of and one behaviour to stop. Options are curated across the four
 * principles and intentionally specific (not slogans) so the commitment
 * is actionable.
 */

import type { ReflectionOption } from '../types/course';

export const doMoreOptions: ReflectionOption[] = [
  {
    id: 'd1',
    principleId: 'raise-bar',
    label: 'Ask "what would great look like?" before "is this good enough?"',
  },
  {
    id: 'd2',
    principleId: 'raise-bar',
    label: 'Take ownership of one thing outside my immediate role this month.',
  },
  {
    id: 'd3',
    principleId: 'turn-action',
    label: 'Lead my weekly update with the outcome, not the activity.',
  },
  {
    id: 'd4',
    principleId: 'turn-action',
    label: 'Finish a stuck critical item before starting anything new.',
  },
  {
    id: 'd5',
    principleId: 'thrive-change',
    label: 'Bring a solution alongside every problem I raise.',
  },
  {
    id: 'd6',
    principleId: 'thrive-change',
    label: 'Run a small experiment instead of waiting for the perfect plan.',
  },
  {
    id: 'd7',
    principleId: 'move-fast',
    label: 'Make decisions at 75% confidence with a written reversal trigger.',
  },
  {
    id: 'd8',
    principleId: 'move-fast',
    label: 'Escalate a blocker as soon as it costs us a day.',
  },
];

export const stopOptions: ReflectionOption[] = [
  {
    id: 's1',
    principleId: 'raise-bar',
    label: 'Accepting "good enough" when I can see what would make it great.',
  },
  {
    id: 's2',
    principleId: 'raise-bar',
    label: 'Optimising for consensus over the better decision.',
  },
  {
    id: 's3',
    principleId: 'turn-action',
    label: 'Measuring my week by busyness or volume of work.',
  },
  {
    id: 's4',
    principleId: 'turn-action',
    label: 'Starting new things before finishing the critical ones.',
  },
  {
    id: 's5',
    principleId: 'thrive-change',
    label: 'Saying (or thinking) "this is how we\'ve always done it."',
  },
  {
    id: 's6',
    principleId: 'thrive-change',
    label: 'Waiting for permission to fix something I can see is broken.',
  },
  {
    id: 's7',
    principleId: 'move-fast',
    label: 'Escalating decisions I\'m empowered to make myself.',
  },
  {
    id: 's8',
    principleId: 'move-fast',
    label: 'Letting meetings replace action.',
  },
];
