/**
 * Whether a clip may be shown. A clip that isn't cleared shows under `npm run dev`, and in a build made with
 * NEXT_PUBLIC_UNCLEARED_CLIPS=on, which is only for the private test link. Never set it on Vercel.
 */
const SHOW_ALL = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_UNCLEARED_CLIPS === "on";

export const canShow = (clip: { isCleared: boolean }) => clip.isCleared || SHOW_ALL;
