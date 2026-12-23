import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/siteUrl";

const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/he/q/", "/he/reset/"] },
  sitemap: `${siteUrl}/sitemap.xml`,
});

export default robots;
