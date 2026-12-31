import { canShow } from "@/lib/clips";

/**
 * The dub shown on the home page, under the hero.
 *
 * To use another video: run scripts/makeResult.mjs, which fills a folder, then change this.
 */
export type ResultClip = {
  /** what the video shows, read out by screen readers */
  label: string;
  /** who is seen and heard, named in the note on the clip (components/ui/ClipNote) */
  credit: string;
  /** under public/, starting with a slash */
  folder: string;
  /** the shape of video.mp4. The section is made for wide videos. */
  width: number;
  height: number;
  /** the languages, in the order shown: the original first, then the dubs. */
  voices: string[];
  /**
   * true only when we may show this video in public: we own it or have permission, and the speaker agreed
   * to the dub. Until then the section shows under `npm run dev` only, and a real build leaves it out.
   */
  isCleared: boolean;
};

const CLIP: ResultClip = {
  label: "A physics lecturer holds a heavy pendulum ball right under their chin",
  credit: "Walter Lewin",
  folder: "/dev-preview/results/lecture",
  width: 1280,
  height: 720,
  voices: ["en", "hi", "pa", "ta", "te", "bn"],
  isCleared: false,
};

/** null when there is nothing we may show: then the section is not on the page at all. */
export const RESULT = canShow(CLIP) ? CLIP : null;
