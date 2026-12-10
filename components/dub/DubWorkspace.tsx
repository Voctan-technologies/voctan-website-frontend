"use client";

import { FlaskConical } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { isPreview, startDub, type DubEvent, type DubRequest, type DubRun } from "@/lib/dub";
import { JobView, type JobState } from "./JobView";
import { NewDubForm } from "./NewDubForm";

/** Folds one progress event into the job on screen. */
function apply(job: JobState, e: DubEvent): JobState {
  switch (e.type) {
    case "status":
      return { ...job, status: e.status, error: e.error, progress: e.status === "done" ? 1 : job.progress };
    case "progress":
      return { ...job, progress: Math.max(job.progress, e.progress) };
    case "stage":
      return { ...job, stages: { ...job.stages, [e.stage]: e.status } };
    case "language":
      return { ...job, languages: { ...job.languages, [e.lang]: e.status } };
  }
}

/** New dub → the dub running → back to a fresh form. */
export function DubWorkspace() {
  const [job, setJob] = useState<JobState | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [error, setError] = useState("");
  const run = useRef<DubRun | null>(null);

  // leaving the page stops a preview run and frees the video link
  useEffect(() => () => run.current?.cancel(), []);
  useEffect(() => () => void (job?.url && URL.revokeObjectURL(job.url)), [job?.url]);

  const begin = async (req: DubRequest, url: string) => {
    setError("");
    const base: JobState = {
      jobId: "",
      fileName: req.file.name,
      url,
      durationS: req.durationS,
      langs: req.langs,
      status: "queued",
      progress: 0,
      stages: {},
      languages: {},
    };
    setJob(base);
    window.scrollTo({ top: 0 });
    try {
      run.current = await startDub(req, (e) => setJob((j) => (j ? apply(j, e) : j)));
      const id = run.current.jobId;
      setJob((j) => (j ? { ...j, jobId: id } : j));
    } catch (err) {
      setJob(null);
      setError(err instanceof Error ? err.message : "The dub could not start.");
    }
  };

  const fresh = () => {
    run.current?.cancel();
    run.current = null;
    setJob(null);
    setFormKey((k) => k + 1);
  };

  return (
    <main className="mx-auto max-w-[1240px] px-4 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
      {!job ? (
        <header className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="h-display text-[clamp(1.9rem,3.4vw,2.6rem)] text-ink">New dub</h1>
            <p className="mt-2 max-w-xl text-[0.98rem] leading-relaxed text-muted">
              Upload a video and pick the languages. You get one dubbed video and one subtitle file for each.
            </p>
          </div>
          {isPreview ? (
            <p className="flex max-w-sm items-start gap-2.5 rounded-2xl bg-violet-50 px-4 py-3 text-[0.84rem] leading-relaxed text-violet-900 ring-1 ring-violet-200/70">
              <FlaskConical aria-hidden className="mt-0.5 size-4 flex-none text-violet-600" />
              Preview. The dubbing service is not connected yet, so nothing is uploaded and no credits are used.
            </p>
          ) : null}
        </header>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-2xl bg-rose-50 px-4 py-3 text-[0.9rem] text-rose-700 ring-1 ring-rose-200"
        >
          {error}
        </p>
      ) : null}

      {job ? (
        <JobView job={job} onCancel={() => run.current?.cancel()} onNew={fresh} />
      ) : (
        <NewDubForm key={formKey} onStart={begin} />
      )}
    </main>
  );
}
