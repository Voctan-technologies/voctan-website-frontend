"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { jobsHref } from "@/lib/site";
import { JobList } from "./JobList";
import { JobView } from "./JobView";

/** /dub/jobs lists the dubs; /dub/jobs?id=… shows one on its own page. */
export function JobsPage() {
  const router = useRouter();
  const id = useSearchParams().get("id");
  const onDeleted = useCallback(() => router.replace(jobsHref), [router]);

  if (!id) return <JobList />;
  return (
    <div className="max-w-[960px]">
      <Link
        href={jobsHref}
        className="drop-in mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All dubs
      </Link>
      <JobView key={id} id={id} onDeleted={onDeleted} />
    </div>
  );
}
