"use client";

import { LoaderCircle, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Reveals } from "@/components/motion/Reveals";
import { Title } from "@/components/ui/Section";
import { ApiError, createJob, uploadVideo } from "@/lib/api";
import { jobHref } from "@/lib/site";
import { fmtBytes } from "./format";
import { NewDubForm, type DubRequest } from "./NewDubForm";
import { useSession } from "./Session";
import { WorkPage } from "./WorkPage";

type Sending = { file: File; progress: number; phase: "upload" | "start" };

/**
 * New dub: the form, then the upload (straight to storage, with progress),
 * then the dub starts and its own page takes over, so a reload or a closed
 * tab never loses it.
 */
export function DubWorkspace() {
  const router = useRouter();
  const { refresh } = useSession();
  const [sending, setSending] = useState<Sending | null>(null);
  const [error, setError] = useState("");
  const abort = useRef<AbortController | null>(null);
  /** a dub started from this form, and the page went on to it */
  const started = useRef(false);
  /** a new key gives a fresh, empty form */
  const [formKey, setFormKey] = useState(0);

  // Next keeps this page alive, hidden, after you leave it (cacheComponents), state and all.
  // Once a dub has started, coming back to New dub must show a fresh form, not the old
  // "Starting your dub" screen still turning. Runs as the page is hidden.
  useLayoutEffect(
    () => () => {
      if (!started.current) return;
      started.current = false;
      setSending(null);
      setError("");
      setFormKey((k) => k + 1);
    },
    [],
  );

  // leaving the page mid-upload stops it
  useEffect(() => () => abort.current?.abort(), []);

  const begin = async (req: DubRequest) => {
    setError("");
    const ctrl = new AbortController();
    abort.current = ctrl;
    setSending({ file: req.file, progress: 0, phase: "upload" });
    window.scrollTo({ top: 0 });
    try {
      const uploadId = await uploadVideo(
        req.file,
        (p) => setSending((s) => (s ? { ...s, progress: p } : s)),
        ctrl.signal,
      );
      setSending((s) => (s ? { ...s, phase: "start" } : s));
      const job = await createJob({
        uploadId,
        targetLangs: req.langs,
        ownsVideo: true,
        voice: req.voice,
        glossary: req.glossary.length ? req.glossary : undefined,
      });
      void refresh(); // credits are now held
      started.current = true;
      router.push(jobHref(job.id));
    } catch (err) {
      setSending(null);
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (err instanceof ApiError) {
        if (err.code === "UNAUTHENTICATED") return; // the session sends them to sign in
        setError(
          err.code === "INTERNAL" && err.requestId ? `${err.message} (reference ${err.requestId})` : err.message,
        );
      } else setError("The dub could not start. Please try again.");
      // the form keeps what was picked, so they can fix it and try again
    }
  };

  const stop = () => {
    abort.current?.abort();
    setSending(null);
  };

  const pct = sending ? Math.round(sending.progress * 100) : 0;

  return (
    <WorkPage>
      {!sending ? (
        <header className="mb-8 sm:mb-10">
          <Title as="h1" lines={["Dub your", "video."]} className="text-hero text-ink" />
          <p data-reveal className="mt-5 max-w-[520px] text-intro text-pretty text-ink-soft">
            Upload a video and pick the languages. You get one dubbed video and one subtitle file for each.
          </p>
        </header>
      ) : null}

      {error ? (
        <p role="alert" className="mb-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}

      {sending ? (
        <section
          aria-live="polite"
          className="mx-auto mt-4 max-w-xl rounded-[28px] border border-line bg-white p-6 shadow-[0_1px_2px_rgb(31_30_38/0.04)] sm:p-8"
        >
          <span className="grid size-12 place-items-center rounded-2xl bg-violet-400 text-white">
            {sending.phase === "upload" ? (
              <Upload aria-hidden className="size-5" />
            ) : (
              <LoaderCircle aria-hidden className="size-5 animate-spin" />
            )}
          </span>
          <h1 className="mt-6 h-display text-h4 text-ink">
            {sending.phase === "upload" ? "Uploading" : "Starting your dub"}
          </h1>
          <p className="mt-2 truncate text-ui text-ink-soft">{sending.file.name}</p>
          <div className="mt-6 flex items-center justify-between text-caption">
            <span className="text-muted">
              {sending.phase === "upload"
                ? `${fmtBytes(sending.file.size * sending.progress)} of ${fmtBytes(sending.file.size)}`
                : "Checking the video and holding the credits"}
            </span>
            <span className="font-mono text-ink tabular-nums">{pct}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Upload progress"
            className="mt-2 h-2 overflow-hidden rounded-full bg-violet-100"
          >
            <div
              className="h-full rounded-full bg-violet-400 transition-[width] duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          {sending.phase === "upload" ? (
            <button
              type="button"
              onClick={stop}
              className="mt-7 inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-ui font-medium text-ink transition-colors hover:border-ink/25"
            >
              <X aria-hidden className="size-4" />
              Cancel upload
            </button>
          ) : null}
        </section>
      ) : null}

      {/* hidden, not unmounted, while sending: a failed start comes back to the same choices */}
      <div hidden={Boolean(sending)}>
        <NewDubForm key={formKey} onStart={begin} />
      </div>
      <Reveals />
    </WorkPage>
  );
}
