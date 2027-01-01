"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { dubHref } from "@/lib/site";
import { Editor } from "./editor/Editor";
import { JobList } from "./JobList";
import { WorkPage } from "./WorkPage";

/** /dub: My dubs, with a new dub on top. /dub?id=… opens that dub in the editor, a screen of its own. */
export function DubHome() {
  const router = useRouter();
  const id = useSearchParams().get("id");
  const onDeleted = useCallback(() => router.replace(dubHref), [router]);

  if (id) return <Editor key={id} id={id} onDeleted={onDeleted} />;
  return (
    <WorkPage>
      <JobList />
    </WorkPage>
  );
}
