import { absoluteUrl } from "@/config/site";
import { getPosts } from "@/lib/posts";
import { toKstIso } from "@/lib/posts/date";
import { xmlResponse } from "@/lib/seo/xml";

export const dynamic = "force-static";

const entry = (path: string, modified: Date, frequency: string, priority: string) => `<url>
<loc>${absoluteUrl(path)}</loc>
<lastmod>${toKstIso(modified)}</lastmod>
<changefreq>${frequency}</changefreq>
<priority>${priority}</priority>
</url>`;

export function GET() {
  const now = new Date();
  const urls = [
    ...getPosts().map((post) => entry(post.url, post.updatedAt ?? post.date, "weekly", "0.8")),
    entry("/", now, "monthly", "0.5"),
    entry("/about/", now, "monthly", "0.5"),
  ];
  return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`);
}
