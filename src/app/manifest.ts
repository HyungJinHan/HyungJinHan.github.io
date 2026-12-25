import type { MetadataRoute } from "next";
import { withBase } from "@/config/base-path";
import { site } from "@/config/site";
import { BROWSER_COLOR } from "@/lib/preferences";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.title,
    short_name: site.title,
    description: site.description,
    icons: [
      { src: withBase(`${site.favicons}/web-app-manifest-192x192.png`), sizes: "192x192", type: "image/png" },
      { src: withBase(`${site.favicons}/web-app-manifest-512x512.png`), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    start_url: withBase("/"),
    theme_color: BROWSER_COLOR.one.dark,
    background_color: "#23272e",
    display: "standalone",
  };
}
