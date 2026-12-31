import type { CSSProperties } from "react";

/**
 * Behind the sign-in window: the home page's pale rings, spreading from the middle of the screen, so the window stands in
 * them (the author, 30 December; the white staircase and faint language lines were the other two tried).
 */
export function AuthBackdrop() {
  return (
    <div
      aria-hidden
      className="echo-rings pointer-events-none fixed inset-0 -z-10"
      style={{ "--wheel-x": "50vw", "--wheel-y": "50vh", "--wheel-r": "34vmin" } as CSSProperties}
    />
  );
}
