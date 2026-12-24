import type { MetadataRoute } from "next";
import { AI_BOTS } from "@/lib/blocked-bots";
import { SITE_URL } from "@/lib/institute";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // AI crawlers / scrapers: not allowed to read or copy any page.
      { userAgent: AI_BOTS, disallow: "/" },
      // Search engines and everyone else: public pages only.
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/owner", "/teacher", "/student", "/api", "/login"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
