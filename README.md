# Door 2 Principles — Micro-Course

A 5-minute interactive web course that teaches Okta's Door 2 Principles. Built with React, Vite, TypeScript, Tailwind CSS, and framer-motion.

## Run locally

```bash
cd ~/door-2-principles
npm install
npm run dev          # http://localhost:5173
```

Production build:

```bash
npm run build        # outputs to /dist
npm run preview      # preview the production build
```

## Editing course content

All course copy lives in **one file**:

```
src/data/courseContent.ts
```

That file contains:

- `courseMeta` — title, subtitle, intro text, duration.
- `principles` — the 4 Door 2 Principles with their `doMoreOf`, `stop`, and inline scenario.
- `finalQuiz` — the 4 final-quiz questions.

Edit any string, save, and the dev server hot-reloads. The principle list and quiz are arrays — you can add or remove entries and the UI/progress bar will adapt automatically.

> ⚠️ The four principles are pulled verbatim from Okta's Door 2 source. Do not invent new principles.

## Project structure

```
src/
├── data/courseContent.ts       ⭐ all course text
├── types/course.ts             types
├── hooks/useProgress.ts        localStorage progress hook
├── components/
│   ├── AuroraBackground.tsx
│   ├── Button.tsx
│   ├── ProgressBar.tsx
│   ├── LessonCard.tsx          click-to-reveal Do/Stop card
│   ├── ScenarioCard.tsx        scenario MCQ with instant feedback
│   ├── QuizQuestion.tsx        final-quiz question
│   └── CompletionScreen.tsx    score + badge
└── screens/
    ├── LandingScreen.tsx
    ├── IntroScreen.tsx
    ├── PrincipleScreen.tsx
    └── FinalQuizScreen.tsx
```

## Accessibility

- All interactions are real `<button>` elements with visible focus rings.
- Reveal cards expose `aria-expanded` and respond to Enter / Space.
- Scenario feedback is announced via `aria-live="polite"`.
- Honors `prefers-reduced-motion` (animations disabled).

## Progress

Progress is persisted to `localStorage` under the key `door2-progress-v1`. Refresh mid-course and the landing screen will offer to resume. The completion screen's "Restart" clears progress.
# micro-learning-course
# micro-learning-course
