import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GameShell } from '../components/GameShell';
import { HUD } from '../components/HUD';
import { Button } from '../components/Button';
import { useSound } from '../hooks/useSound';
import { usePerformanceAnalysis } from '../hooks/usePerformanceAnalysis';
import {
  barrierOptions,
  focusOptions,
  recommendedFocusForPrinciple,
} from '../data/actionPlanOptions';
import { principles } from '../data/courseContent';
import type { Progress, ActionPlanInputs } from '../hooks/useProgress';

type Props = {
  progress: Progress;
  onChange: (next: Partial<ActionPlanInputs>) => void;
  onContinue: () => void;
  onRestart: () => void;
};

const GEMINI_URL = 'https://gemini.google.com/';

export function ActionPlanScreen({
  progress,
  onChange,
  onContinue,
  onRestart,
}: Props) {
  const sound = useSound();
  const analysis = usePerformanceAnalysis(progress);

  // Default the focus to the principle the learner most needs to practise.
  const recommendedFocusId = useMemo(() => {
    if (analysis.weakestPrinciple) {
      return recommendedFocusForPrinciple(analysis.weakestPrinciple.id);
    }
    return focusOptions[0].id;
  }, [analysis.weakestPrinciple]);

  const inputs = progress.actionPlan;
  // Effective focus: explicit pick wins, else recommended.
  const effectiveFocusId = inputs.focusId ?? recommendedFocusId;

  // Track the local input values (controlled with onChange persisting to progress).
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(t);
  }, [copied]);

  const promptText = useMemo(
    () =>
      buildPrompt({
        role: inputs.role.trim(),
        situation: inputs.situation.trim(),
        focusId: effectiveFocusId,
        barrierId: inputs.barrierId,
        analysis,
      }),
    [inputs.role, inputs.situation, effectiveFocusId, inputs.barrierId, analysis],
  );

  const ready = inputs.role.trim().length > 0 && inputs.situation.trim().length > 0;

  const handleCopy = async () => {
    sound.play('click');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(promptText);
      } else {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = promptText;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <GameShell
      maxWidth="3xl"
      header={
        <HUD
          phaseLabel="30-Day Action Plan Builder"
          context="Turn your reads into a plan you can actually run."
          onRestart={onRestart}
        />
      }
      center={
        <div className="mx-auto w-full max-w-3xl space-y-6">
          {/* Hero */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              Build your 30-day plan.
            </h1>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Two short inputs and two picks. We will turn your game results into
              a prompt you can paste straight into Gemini to get a personalised
              30-day plan.
            </p>
          </motion.div>

          {/* Form */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-5 backdrop-blur-xl sm:p-6">
            <div className="space-y-5">
              <Field
                id="ap-role"
                label="My role or context"
                hint="Helps the plan land for the work you actually do."
              >
                <input
                  id="ap-role"
                  type="text"
                  value={inputs.role}
                  onChange={(e) => onChange({ role: e.target.value })}
                  placeholder="e.g. L&D manager, team lead, project manager, individual contributor"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-3 text-base text-white placeholder:text-slate-500 focus:border-brand-coral focus:outline-none focus:ring-2 focus:ring-brand-coral/40"
                  autoComplete="off"
                />
              </Field>

              <Field
                id="ap-situation"
                label="A real situation where I can apply Door 2"
                hint="The plan is built around this — keep it specific."
              >
                <input
                  id="ap-situation"
                  type="text"
                  value={inputs.situation}
                  onChange={(e) => onChange({ situation: e.target.value })}
                  placeholder="e.g. improving team meetings, launching a project, reducing rework"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-3 text-base text-white placeholder:text-slate-500 focus:border-brand-coral focus:outline-none focus:ring-2 focus:ring-brand-coral/40"
                  autoComplete="off"
                />
              </Field>

              <Field
                id="ap-focus"
                label="My main focus for the next 30 days"
                hint={
                  inputs.focusId === null
                    ? 'Suggested from your results — change it if you prefer.'
                    : undefined
                }
              >
                <select
                  id="ap-focus"
                  value={effectiveFocusId}
                  onChange={(e) => onChange({ focusId: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-3 text-base text-white focus:border-brand-coral focus:outline-none focus:ring-2 focus:ring-brand-coral/40"
                >
                  {focusOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field id="ap-barrier" label="My biggest barrier">
                <select
                  id="ap-barrier"
                  value={inputs.barrierId ?? ''}
                  onChange={(e) =>
                    onChange({ barrierId: e.target.value || null })
                  }
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-3 text-base text-white focus:border-brand-coral focus:outline-none focus:ring-2 focus:ring-brand-coral/40"
                >
                  <option value="">Choose a barrier…</option>
                  {barrierOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>

          {/* Generated prompt */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/65 p-5 backdrop-blur-xl sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-brand-coral">
                  Your Gemini prompt
                </div>
                <div className="text-base font-semibold text-white sm:text-lg">
                  Copy this and paste it into Gemini.
                </div>
              </div>
              <a
                href={GEMINI_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
              >
                Open Gemini ↗
              </a>
            </div>

            <textarea
              readOnly
              value={promptText}
              aria-label="Generated Gemini prompt"
              className="h-72 w-full resize-y rounded-xl border border-white/10 bg-slate-950/70 p-4 font-mono text-[13px] leading-relaxed text-slate-100 focus:border-brand-coral focus:outline-none focus:ring-2 focus:ring-brand-coral/40"
              onFocus={(e) => e.currentTarget.select()}
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div
                aria-live="polite"
                className={`text-sm ${copied ? 'text-emerald-200' : 'text-slate-400'}`}
              >
                {copied
                  ? 'Prompt copied. Paste it into Gemini to create your 30-day plan.'
                  : 'Copy the prompt, then paste it into Gemini in a new tab.'}
              </div>
              <Button onClick={handleCopy} disabled={!ready}>
                {copied ? 'Copied' : 'Copy prompt'}
              </Button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Privacy: your inputs stay in this browser unless you choose to copy
              them into Gemini. Nothing is sent automatically.
            </p>
          </div>

          {/* Continue */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-400">
              {ready
                ? 'Plan ready when you are.'
                : 'Add your role and situation to enable copy.'}
            </p>
            <Button
              size="lg"
              onClick={() => {
                sound.play('click');
                onContinue();
              }}
            >
              Finish
            </Button>
          </div>
        </div>
      }
    />
  );
}

// ─── Field shell ─────────────────────────────────────────────────────────

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-white"
      >
        {label}
      </label>
      {children}
      {hint && (
        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{hint}</p>
      )}
    </div>
  );
}

// ─── Prompt builder (pure) ───────────────────────────────────────────────

type BuilderInput = {
  role: string;
  situation: string;
  focusId: string;
  barrierId: string | null;
  analysis: ReturnType<typeof usePerformanceAnalysis>;
};

function buildPrompt({
  role,
  situation,
  focusId,
  barrierId,
  analysis,
}: BuilderInput): string {
  const focus = focusOptions.find((f) => f.id === focusId);
  const barrier = barrierId
    ? barrierOptions.find((b) => b.id === barrierId)
    : null;

  const principleBlock = principles
    .map(
      (p) =>
        `- ${p.title.replace(/\.$/, '')}: ${p.tagline.replace(/\s+/g, ' ').trim()}`,
    )
    .join('\n');

  const strengthsBlock = analysis.strengths.map((s) => `  - ${s}`).join('\n');
  const sharpenBlock = analysis.sharpen.map((s) => `  - ${s}`).join('\n');

  const strongestLine = analysis.strongestPrinciple
    ? `- Strongest principle: ${analysis.strongestPrinciple.title}`
    : '- Strongest principle: not yet clear from this run';
  const weakestLine = analysis.weakestPrinciple
    ? `- Principle to practise most: ${analysis.weakestPrinciple.title}`
    : '- Principle to practise most: not yet clear from this run';

  const summaryLine = `- Overall judgement: ${analysis.summary}`;

  return `Act as an L&D coach. Help me create a practical 30-day action plan to apply the Door 2 Principles in my work.

My role/context:
${role || '[not provided]'}

Situation I want to improve:
${situation || '[not provided]'}

My game results suggest:
${summaryLine}
- Strengths:
${strengthsBlock}
- Areas to sharpen:
${sharpenBlock}
${strongestLine}
${weakestLine}

My focus for the next 30 days:
${focus ? focus.detail : 'creating clearer alignment before execution'}

My biggest barrier:
${barrier ? barrier.detail : 'not specified'}

Door 2 Principles:
${principleBlock}

Please create:
1. A 30-day plan split into weeks.
2. One small daily behaviour to practise.
3. A weekly reflection question.
4. A way to measure progress.
5. Two likely obstacles and how to handle them.
6. A short reminder I can use before meetings or decisions.

Keep the plan practical, realistic, and easy to follow.`;
}
