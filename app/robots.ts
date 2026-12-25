import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/**
 * Every page may be read. The workspace pages (/dub) stay readable on purpose: they say "noindex" themselves,
 * and a blocked page can't say it. The policy PDFs and brand files are copies of pages, so they are not read.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/legal/", "/brand/"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
