import { gsap } from "gsap";

/**
 * The curved edge of a dark, screen-filling part of the page: it rises from below with a round top and leaves
 * upwards with a round bottom. `top` and `bottom` are where the part is on the screen, in pixels. The curve
 * flattens as an edge reaches the end of the screen, so a part that fills it has no corners left open.
 * Returns CSS radii, for `border-radius` or the `round` of a `clip-path`.
 */
export function curveRadii({ top, bottom }: { top: number; bottom: number }, width: number, height: number) {
  const most = gsap.utils.clamp(44, 150, width * 0.09);
  const above = most * gsap.utils.clamp(0, 1, top / (height * 0.4));
  const below = most * gsap.utils.clamp(0, 1, (height - bottom) / (height * 0.4));
  return `50% / ${above}px ${above}px ${below}px ${below}px`;
}
