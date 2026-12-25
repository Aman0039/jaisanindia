import type { MetadataRoute } from "next";
import { isLive } from "@/content/site";
import { abs } from "@/lib/seo";

/** The demo is closed to every crawler. It opens when NEXT_PUBLIC_SITE_LIVE=true. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: isLive ? { userAgent: "*", allow: "/", disallow: "/brochure/*/print" } : { userAgent: "*", disallow: "/" },
    sitemap: abs("/sitemap.xml"),
  };
}
