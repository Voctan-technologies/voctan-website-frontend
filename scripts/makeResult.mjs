/**
 * Turns one original video and its Voctan dubs into the files the "results" section on the home page plays.
 *
 *   node scripts/makeResult.mjs <folder> <code>=<original.mp4> <code>=<dub.mp4> [<code>=<dub.mp4> ...]
 *   node scripts/makeResult.mjs public/results/class hi=class.mp4 en=class_en-IN.mp4 ta=class_ta-IN.mp4
 *
 * The first video is the original. Writes video.mp4 (the picture, no sound), poster.jpg, and one <code>.m4a per
 * language. Then point lib/results.ts at the folder.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

/** every voice equally loud, so switching never makes a visitor reach for the volume */
const LOUDNESS = "loudnorm=I=-16:TP=-1.5:LRA=11";

const [folder, ...pairs] = process.argv.slice(2);
if (!folder || pairs.length < 2) {
  console.error("Usage: node scripts/makeResult.mjs <folder> <code>=<original.mp4> <code>=<dub.mp4> ...");
  process.exit(1);
}

const run = (tool, args) => execFileSync(tool, ["-v", "error", ...args]);

const voices = pairs.map((pair) => ({ code: pair.slice(0, pair.indexOf("=")), video: pair.slice(pair.indexOf("=") + 1) }));

mkdirSync(folder, { recursive: true });
const picture = join(folder, "video.mp4");
run("ffmpeg", [
  ...["-y", "-i", voices[0].video, "-an"],
  ...["-vf", "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))',fps=30"],
  ...["-c:v", "libx264", "-profile:v", "main", "-preset", "slow", "-crf", "27", "-maxrate", "1800k", "-bufsize", "3600k"],
  ...["-pix_fmt", "yuv420p", "-movflags", "+faststart", picture],
]);
run("ffmpeg", ["-y", "-ss", "0.5", "-i", picture, "-frames:v", "1", "-q:v", "4", join(folder, "poster.jpg")]);

for (const { code, video } of voices) {
  run("ffmpeg", [
    ...["-y", "-i", video, "-vn", "-af", LOUDNESS, "-ar", "48000", "-ac", "1"],
    ...["-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", join(folder, `${code}.m4a`)],
  ]);
}

const size = run("ffprobe", ["-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", picture]);
console.log(`${folder} is ready: ${String(size).trim()}, voices: ${voices.map((v) => v.code).join(", ")}`);
