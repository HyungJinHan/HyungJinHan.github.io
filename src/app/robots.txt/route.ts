import { absoluteUrl } from "@/config/site";

export const dynamic = "force-static";

export const GET = () =>
  new Response(`User-agent: *\n\nDisallow: /norobots/\n\nSitemap: ${absoluteUrl("/sitemap.xml")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
