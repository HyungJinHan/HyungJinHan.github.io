import { absoluteUrl, site } from "@/config/site";
import { renderPlain } from "@/lib/markdown";
import { getPosts } from "@/lib/posts";
import { escapeXml, xmlResponse } from "@/lib/seo/xml";

export const dynamic = "force-static";

const LIMIT = 20;

export function GET() {
  const items = getPosts().slice(0, LIMIT).map((post) => {
    const url = absoluteUrl(post.url);
    return `<item>
<title>${escapeXml(post.title)}</title>
<description>${escapeXml(renderPlain(post.markdown))}</description>
<pubDate>${post.date.toUTCString()}</pubDate>
<link>${url}</link>
<guid isPermaLink="true">${url}</guid>
</item>`;
  });
  return xmlResponse(`<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escapeXml(site.title)}</title>
<description>${escapeXml(site.description)}</description>
<link>${absoluteUrl("/")}</link>
<atom:link href="${absoluteUrl("/rss.xml")}" rel="self" type="application/rss+xml"/>
<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items.join("\n")}
</channel>
</rss>`);
}
