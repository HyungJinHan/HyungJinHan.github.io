import { withBase } from "@/config/base-path";
import { absoluteUrl, site } from "@/config/site";
import { defaultLanguage } from "@/lib/i18n";
import { LANGUAGES } from "@/lib/languages";
import { getPosts } from "@/lib/posts";
import { toKstIso } from "@/lib/posts/date";
import { escapeXml, xmlResponse } from "@/lib/seo/xml";

export const dynamic = "force-static";

const LIMIT = 5;

export function GET() {
  const now = new Date();
  const entries = getPosts().slice(0, LIMIT).map((post) => {
    const url = absoluteUrl(post.url);
    const title = escapeXml(post.title);
    return `<entry>
<title>${title}</title>
<link href="${url}" rel="alternate" type="text/html" title="${title}"/>
<published>${toKstIso(post.date)}</published>
<updated>${toKstIso(post.updatedAt ?? post.date)}</updated>
<id>${url}</id>
<content type="text/html" src="${url}"/>
<author><name>${escapeXml(post.author ?? site.author)}</name></author>
${post.categories.map((name) => `<category term="${escapeXml(name)}"/>`).join("\n")}
<summary>${escapeXml(post.description)}</summary>
</entry>`;
  });
  return xmlResponse(`<feed xmlns="http://www.w3.org/2005/Atom">
<id>${absoluteUrl("/")}</id>
<title>${escapeXml(site.title)}</title>
<subtitle>${escapeXml(site.description)}</subtitle>
<updated>${toKstIso(now)}</updated>
<author><name>${site.author}</name><uri>${absoluteUrl("/")}</uri></author>
<link rel="self" type="application/atom+xml" href="${absoluteUrl("/feed.xml")}"/>
<link rel="alternate" type="text/html" hreflang="${LANGUAGES[defaultLanguage].tag}" href="${absoluteUrl("/")}"/>
<rights>© ${toKstIso(now).slice(0, 4)} ${site.author}</rights>
<icon>${withBase(site.favicons)}/favicon.ico</icon>
<logo>${withBase(site.favicons)}/favicon-96x96.png</logo>
${entries.join("\n")}
</feed>`);
}
