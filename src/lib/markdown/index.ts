import "server-only";

import { cache } from "react";
import { getPost } from "@/lib/posts";
import { renderDiagram } from "./diagram";
import { highlight } from "./highlight";
import { getImageSize, getImageSources, toImageUrl } from "./image";
import { attributes, escapeHtml, renderKramdown, type CodeBlock } from "./kramdown/render";
import type { Attrs } from "./kramdown/types";
import { languageName } from "./languages";
import { renderMath } from "./math";

const COPY_BUTTON = '<button type="button" class="code-copy" data-copy aria-label="코드 복사"></button>';

function renderCode({ code, lang, attrs: { file, class: names, ...attrs } }: CodeBlock) {
  const diagram = lang === "mermaid" && renderDiagram(code);
  if (diagram) return `<div class="diagram" style="--width: ${diagram.width}px">${diagram.svg}</div>\n`;
  const text = code.replace(/\n+$/, "");
  const lines = text.split("\n").map((_, index) => index + 1).join("\n");
  return `<figure${attributes({ ...attrs, class: ["code-block", names].filter(Boolean).join(" ") })}>
<figcaption>${escapeHtml(file ?? languageName(lang))}${COPY_BUTTON}</figcaption>
<div class="code-body"><span class="code-lines" aria-hidden="true">${lines}</span><pre><code>${highlight(text, lang)}</code></pre></div>
</figure>\n`;
}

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

/** 넓은 표는 화면을 넓히지 않고 상자 안에서 옆으로 민다 */
const wrapTables = (html: string) =>
  html.replace(/<table/g, '<div class="table-wrapper"><table').replace(/<\/table>/g, "</table></div>");

export const renderMarkdown = (markdown: string) =>
  wrapTables(renderKramdown(markdown, { code: renderCode, image: renderImage }));

/** 화면에 그릴 글. 같은 글을 여러 곳에서 불러도 한 번만 바꾼다. 수식은 math: true 인 글에서만 읽는다 */
export const renderPost = cache((slug: string) => {
  const { markdown, math } = getPost(slug)!;
  const html = renderMarkdown(markdown);
  return math ? renderMath(html) : html;
});

/** RSS 처럼 화면 밖에서 읽는 곳에 줄 꾸밈없는 HTML */
export const renderPlain = (markdown: string) => renderKramdown(markdown);
