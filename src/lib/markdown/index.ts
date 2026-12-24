import "server-only";

import { cache } from "react";
import { withBaseInHtml } from "@/config/base-path";
import { site } from "@/config/site";
import { animateHeadings } from "@/lib/emoji";
import { defaultLanguage } from "@/lib/i18n";
import type { Language } from "@/lib/languages";
import { getPost } from "@/lib/posts";
import { decodeSlug } from "@/lib/posts/paths";
import { translatedPath } from "@/lib/posts/translation";
import { ABOUT_FILE } from "@/config/schema";
import { renderDiagram } from "./diagram";
import { getImageSize, getImageSources, toImageUrl } from "./image";
import { attributes, renderKramdown } from "./kramdown/render";
import type { Attrs } from "./kramdown/types";
import { expandLiquid } from "./liquid";
import { renderMath } from "./math";
import { renderMarkdown } from "./render";

function renderImage({ src: original = "", ...attrs }: Attrs) {
  const src = toImageUrl(original);
  const size = getImageSize(src);
  if (size && !attrs.width && !attrs.height) Object.assign(attrs, { width: `${size.width}`, height: `${size.height}` });
  const copies = attrs.width ? getImageSources(src) : null;
  return `<img${attributes({
    src,
    ...attrs,
    srcset: copies?.srcSet,
    sizes: copies?.sizes,
    alt: attrs.alt ?? "",
    loading: "lazy",
    decoding: "async",
  })} />`;
}

const POST_LINK = /href="(https?:\/\/[^"]+?)?(\/posts\/([^"/?#]+))/g;

/** 옮긴 글에서 다른 글로 거는 링크는 그 글도 옮겨져 있으면 옮긴 글로 잇는다 */
const linkTranslations = (html: string, language: Language) =>
  html.replace(POST_LINK, (link, origin: string | undefined, path: string, slug: string) =>
    (!origin || origin === site.url) && getPost(decodeSlug(slug), language) ? `href="${origin ?? ""}${translatedPath(language, path)}` : link,
  );

/** 화면에 그릴 글. 같은 글을 여러 곳에서 불러도 한 번만 바꾼다. 수식과 그래프는 글 정보에서 켠 글에서만 그린다 */
export const renderPost = cache((slug: string, language: Language = defaultLanguage) => {
  const { markdown, math, mermaid } = getPost(slug, language)!;
  const html = renderMarkdown(markdown, { image: renderImage, diagram: mermaid ? renderDiagram : undefined });
  const linked = language === defaultLanguage ? html : linkTranslations(html, language);
  return withBaseInHtml(math ? renderMath(linked) : linked);
});

/** RSS 처럼 화면 밖에서 읽는 곳에 줄 꾸밈없는 HTML */
export const renderPlain = (markdown: string) => renderKramdown(markdown);

/** 정보 화면의 본문. 글과 같은 문법에 글 기록을 더했다 */
export const renderAbout = (markdown: string) =>
  withBaseInHtml(
    animateHeadings(
      renderMath(renderMarkdown(expandLiquid(markdown, { name: ABOUT_FILE, isAbout: true }), { image: renderImage, diagram: renderDiagram })),
    ),
  );
