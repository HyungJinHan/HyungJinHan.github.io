import "server-only";

import { cache } from "react";
import { getPost } from "@/lib/posts";
import { renderDiagram } from "./diagram";
import { getImageSize, getImageSources, toImageUrl } from "./image";
import { attributes, renderKramdown } from "./kramdown/render";
import type { Attrs } from "./kramdown/types";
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

/** 화면에 그릴 글. 같은 글을 여러 곳에서 불러도 한 번만 바꾼다. 수식과 그래프는 글 정보에서 켠 글에서만 그린다 */
export const renderPost = cache((slug: string) => {
  const { markdown, math, mermaid } = getPost(slug)!;
  const html = renderMarkdown(markdown, { image: renderImage, diagram: mermaid ? renderDiagram : undefined });
  return math ? renderMath(html) : html;
});

/** RSS 처럼 화면 밖에서 읽는 곳에 줄 꾸밈없는 HTML */
export const renderPlain = (markdown: string) => renderKramdown(markdown);

/** 글이 아닌 화면(정보)에 넣는 그림 하나 */
export const renderPicture = ({ path, alt }: { path: string; alt: string }) => `<p>${renderImage({ src: path, alt })}</p>`;

/** 글이 아닌 화면(정보)에 쓰는 마크다운 */
export const renderPage = (markdown: string) => renderMarkdown(markdown, { image: renderImage });
