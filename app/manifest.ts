import type { MetadataRoute } from "next";

// Lets a matchmaker keep Matchic on her phone's home screen like any other app.
const manifest = (): MetadataRoute.Manifest => ({
  name: "Matchic",
  short_name: "Matchic",
  description: "כל המשודכים, ההצעות והבירורים במקום אחד",
  lang: "he",
  dir: "rtl",
  start_url: "/he/dashboard",
  scope: "/he",
  display: "standalone",
  background_color: "#fffaf4",
  theme_color: "#6b0f2b",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
  ],
});

export default manifest;
