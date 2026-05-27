/**
 * Options for the 30-Day Action Plan Builder.
 *
 * Edit the labels here to update the dropdowns. Each option also carries
 * a short id used in the generated Gemini prompt and persisted with
 * progress so a resume restores the form selection.
 */

import type { PrincipleId } from '../types/course';

export type FocusOption = {
  id: string;
  /** Short label shown in the dropdown. */
  label: string;
  /** Used by the prompt builder. */
  detail: string;
  /** Which Door 2 principle this focus most directly addresses. */
  principleId: PrincipleId;
};

export const focusOptions: FocusOption[] = [
  {
    id: 'spot-risk',
    label: 'Spotting risk earlier',
    detail: 'spotting risk earlier, before it becomes urgent',
    principleId: 'thrive-change',
  },
  {
    id: 'clearer-alignment',
    label: 'Creating clearer alignment',
    detail: 'creating clearer alignment before execution kicks in',
    principleId: 'turn-action',
  },
  {
    id: 'feedback-action',
    label: 'Turning feedback into action',
    detail: 'turning feedback into one concrete next step',
    principleId: 'raise-bar',
  },
  {
    id: 'reduce-low-value',
    label: 'Reducing low-value activity',
    detail: 'reducing work that no longer adds value',
    principleId: 'turn-action',
  },
  {
    id: 'speed-with-clarity',
    label: 'Moving faster without losing clarity',
    detail: 'moving faster while keeping the team aligned',
    principleId: 'move-fast',
  },
  {
    id: 'follow-through',
    label: 'Improving follow-through',
    detail: 'finishing the critical work I start',
    principleId: 'turn-action',
  },
  {
    id: 'judgement-pressure',
    label: 'Strengthening judgement under pressure',
    detail: 'making sharper calls when the clock is on',
    principleId: 'move-fast',
  },
];

export type BarrierOption = {
  id: string;
  label: string;
  detail: string;
};

export const barrierOptions: BarrierOption[] = [
  {
    id: 'time',
    label: 'Lack of time',
    detail: 'I rarely have enough uninterrupted time to think or follow through.',
  },
  {
    id: 'priorities',
    label: 'Unclear priorities',
    detail: 'Priorities shift often and the most important work is not always obvious.',
  },
  {
    id: 'difficult-conversations',
    label: 'Difficult conversations',
    detail: 'Naming the real concern with people I work with is hard.',
  },
  {
    id: 'stakeholder-alignment',
    label: 'Stakeholder alignment',
    detail: 'Getting stakeholders to align on the same read takes a lot of effort.',
  },
  {
    id: 'habits',
    label: 'Habits and routines',
    detail: 'My existing routines push me back into old patterns.',
  },
  {
    id: 'confidence-risk',
    label: 'Confidence raising risks',
    detail: 'Naming risks early feels uncomfortable or political.',
  },
  {
    id: 'competing-demands',
    label: 'Competing demands',
    detail: 'I am constantly being pulled across many priorities.',
  },
];

/** Map a principle to a recommended focus id when no calculation is preferred. */
export function recommendedFocusForPrinciple(id: PrincipleId): string {
  const match = focusOptions.find((f) => f.principleId === id);
  return match?.id ?? 'clearer-alignment';
}
