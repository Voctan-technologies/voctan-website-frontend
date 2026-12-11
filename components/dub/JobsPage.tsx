"use client";

import { useSearchParams } from "next/navigation";
import { JobList } from "./JobList";
import { JobView } from "./JobView";

/** /dub/jobs lists the dubs; /dub/jobs?id=… shows one. */
export function JobsPage() {
  const id = useSearchParams().get("id");
  return id ? <JobView key={id} id={id} /> : <JobList />;
}
