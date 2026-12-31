"use client";

import { useEffect, useRef } from "react";
import { ALL_LANGUAGES } from "@/lib/languages";

/** The names of our languages, each in its own script: what the wordmark is written with. */
const NAMES = ALL_LANGUAGES.map((l) => l.native);
const WORDMARK = "/brand/voctan-wordmark.png";

/**
 * Where a row of names runs: the stretches of the line that touch the letters, from a little before to a little after,
 * so the names reach every corner and are then cut by the letters' own edge.
 */
function stretches(shape: Uint8ClampedArray, width: number, height: number, y: number, half: number, pad: number) {
  const ys = [y - half, y - half / 2, y, y + half / 2, y + half].map((v) =>
    Math.min(height - 1, Math.max(0, Math.round(v))),
  );
  const runs: [number, number][] = [];
  let start = -1;
  for (let x = 0; x <= width; x++) {
    const on = x < width && ys.some((v) => shape[(v * width + x) * 4 + 3] > 40);
    if (on && start < 0) start = x;
    if (on || start < 0) continue;
    const from = start - pad;
    const to = x + pad;
    start = -1;
    // two stretches that nearly meet are one row, so no name starts again in a narrow gap
    const prev = runs[runs.length - 1];
    if (prev && from <= prev[1]) prev[1] = to;
    else runs.push([from, to]);
  }
  return runs;
}

/**
 * The footer's wordmark from edge to edge, written in our languages: the ten language names, each in its own script,
 * in close rows that fill the letters completely and are cut by the letters' outline, so the word keeps its exact shape,
 * corners included. It stands still (the author, 30 December: no flight in, no pointer effect), over a faint white in
 * the shape of the letters, so it blends into the footer.
 */
export function WordmarkWords() {
  const stage = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = stage.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!box || !cv || !ctx) return;
    let image: HTMLImageElement | null = null;
    let alive = true;

    const draw = () => {
      if (!image || !alive) return;
      const width = Math.round(box.clientWidth);
      const height = Math.round(box.clientHeight);
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(width * ratio);
      cv.height = Math.round(height * ratio);

      const flat = document.createElement("canvas");
      flat.width = width;
      flat.height = height;
      const fctx = flat.getContext("2d", { willReadFrequently: true })!;
      fctx.drawImage(image, 0, 0, width, height);
      const shape = fctx.getImageData(0, 0, width, height).data;

      const font = Math.max(5.5, Math.min(11, width * 0.0074));
      const line = font * 1.12;
      const gap = font * 0.3;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.font = `600 ${font}px ${getComputedStyle(box).fontFamily}`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgb(255 255 255 / 0.95)";
      const widths = NAMES.map((n) => ctx.measureText(n).width);

      // rows from just above the top to just below the bottom, so the round tops and feet are written too
      const rows = Math.ceil(height / line) + 1;
      const top = (height - (rows - 1) * line) / 2;
      let count = 0;
      for (let r = 0; r < rows; r++) {
        const y = top + r * line;
        let next = r * 3;
        for (const [from, to] of stretches(shape, width, height, y, line * 0.55, font * 2)) {
          for (let x = from; x < to; next++) {
            const n = next % NAMES.length;
            ctx.fillText(NAMES[n], x, y);
            x += widths[n] + gap;
            count++;
          }
        }
      }

      // the letters' own edge cuts the names
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(image, 0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
      box.dataset.words = String(count);
    };

    const resize = new ResizeObserver(draw);
    const img = new Image();
    img.src = WORDMARK;
    Promise.all([img.decode(), document.fonts.ready]).then(() => {
      if (!alive) return;
      image = img;
      draw();
      resize.observe(box);
    });

    return () => {
      alive = false;
      resize.disconnect();
    };
  }, []);

  return (
    <span ref={stage} className="wordmark-stage">
      <span className="wordmark-ghost" />
      <canvas ref={canvas} className="wordmark-canvas" />
    </span>
  );
}
