import { absoluteUrl } from "@/config/site";
import { isTemplateSite } from "@/config/template";
import { getPosts, getTranslatedPosts } from "@/lib/posts";
import { toKstIso } from "@/lib/posts/date";
import { xmlResponse } from "@/lib/seo/xml";
import { homeLanguages } from "@/lib/template/home";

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
    ...[...getPosts(), ...getTranslatedPosts()].map((post) => entry(post.url, post.updatedAt ?? post.date, "weekly", "0.8")),
    ...["/", ...homeLanguages.map((language) => `/${language}/`)].map((path) => entry(path, now, "monthly", "0.5")),
    entry("/about/", now, "monthly", "0.5"),
    ...(isTemplateSite ? ["/releases/", "/contact/", "/contact/list/"].map((path) => entry(path, now, "monthly", "0.5")) : []),
  ];
  return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`);
}
