import { useSound } from '../hooks/useSound';

export function SoundToggle() {
  const { enabled, setEnabled, play } = useSound();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={enabled ? 'Mute sound effects' : 'Enable sound effects'}
      onClick={() => {
        const next = !enabled;
        setEnabled(next);
        if (next) {
          // Confirm the toggle audibly so the user hears it worked.
          setTimeout(() => play('click'), 30);
        }
      }}
      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/50 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition-all hover:border-white/30 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
    >
      <SoundIcon on={enabled} />
      <span>{enabled ? 'Sound on' : 'Sound off'}</span>
    </button>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 5 L6 9 H3 v6 h3 l5 4 z" />
      {on ? (
        <>
          <path d="M16 9 a4 4 0 0 1 0 6" />
          <path d="M19 6 a8 8 0 0 1 0 12" />
        </>
      ) : (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      )}
    </svg>
  );
}
