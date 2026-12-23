import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/siteUrl";

const sitemap = (): MetadataRoute.Sitemap =>
  ["", "/login", "/privacy", "/accessibility"].map((path) => ({ url: `${siteUrl}/he${path}` }));

export default sitemap;
