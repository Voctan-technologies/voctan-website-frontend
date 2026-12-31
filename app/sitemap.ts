import type { MetadataRoute } from "next";
import { COOKIE_POLICY } from "@/lib/legal/cookies";
import { PRIVACY_POLICY } from "@/lib/legal/privacy";
import { TERMS_OF_USE } from "@/lib/legal/terms";
import type { LegalDoc } from "@/lib/legal/types";
import { site } from "@/lib/site";

const policy = (doc: LegalDoc) => ({ url: `${site.url}${doc.path}`, lastModified: new Date(doc.updated) });

/** The public pages, for search engines. The workspace (/dub) is left out: it is for signed-in users. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url },
    { url: `${site.url}/solutions` },
    { url: `${site.url}/pricing` },
    { url: `${site.url}/about` },
    { url: `${site.url}/contact` },
    policy(PRIVACY_POLICY),
    policy(TERMS_OF_USE),
    policy(COOKIE_POLICY),
  ];
}
