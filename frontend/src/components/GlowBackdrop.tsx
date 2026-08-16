/**
 * The page's one signature visual moment: a soft, blurred glow reminiscent of
 * a desk lamp at dusk, sitting behind the hero content. Everything else on
 * the page stays quiet and disciplined so this stays the memorable element.
 */
export function GlowBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 flex justify-center overflow-hidden"
    >
      <div
        className="mt-[-120px] h-[420px] w-[620px] rounded-full opacity-70 blur-3xl"
        style={{
          background:
            'radial-gradient(closest-side, var(--color-primary) 0%, var(--color-soft) 55%, transparent 100%)',
        }}
      />
    </div>
  );
}
