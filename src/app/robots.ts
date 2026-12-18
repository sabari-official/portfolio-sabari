import type { MetadataRoute } from "next";
import { resolvePublicSiteUrl } from "@/lib/data/public-snapshot";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = resolvePublicSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about", "/projects", "/projects/", "/llms.txt"],
        disallow: ["/studio", "/studio/", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
