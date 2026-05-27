/**
 * Fixed full-viewport aurora gradient layered behind everything.
 * - Base linear gradient: navy → electric → violet → magenta
 * - Coral glow top-right, magenta bloom lower-right, cobalt bleed center-left
 * - Slow `aurora` animation gives the overlays a living feel
 */
export function AuroraBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(120deg, #020617 0%, #0a1138 18%, #1238FF 45%, #1D4ED8 60%, #581C87 80%, #7E22CE 100%)',
        }}
      />
      {/* Coral glow — top right */}
      <div
        className="absolute inset-0 animate-aurora"
        style={{
          background:
            'radial-gradient(circle at 88% 8%, rgba(255, 107, 44, 0.55) 0%, rgba(255, 107, 44, 0) 42%)',
        }}
      />
      {/* Magenta bloom — lower right */}
      <div
        className="absolute inset-0 animate-aurora"
        style={{
          animationDelay: '-7s',
          background:
            'radial-gradient(circle at 78% 78%, rgba(126, 34, 206, 0.6) 0%, rgba(126, 34, 206, 0) 55%)',
        }}
      />
      {/* Cobalt bleed — center left */}
      <div
        className="absolute inset-0 animate-aurora"
        style={{
          animationDelay: '-14s',
          background:
            'radial-gradient(circle at 22% 50%, rgba(29, 78, 216, 0.45) 0%, rgba(29, 78, 216, 0) 50%)',
        }}
      />
      {/* Subtle dark vignette so card text always pops */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(2, 6, 23, 0) 50%, rgba(2, 6, 23, 0.55) 100%)',
        }}
      />
    </div>
  );
}
