import type { Attrs } from "@/lib/markdown/kramdown/types";
import type { PostDocument } from "./document";

export type PreviewSource = Pick<PostDocument, "body" | "imagePath" | "math" | "mermaid">;

const PLAIN_PERCENT = /%(?![0-9A-Fa-f]{2})/g;
const YOUTUBE = /^https:\/\/www\.youtube\.com\/embed\//;

/** 옛 글의 폴더 이름에는 ? # % 가 들어 있어 그대로 쓰면 주소가 끊긴다 */
export const toImageUrl = (src: string) =>
  src.startsWith("/assets/") ? src.replace(PLAIN_PERCENT, "%25").replace(/[?#]/g, encodeURIComponent) : src;

async function loadCleaner() {
  const { default: cleaner } = await import("dompurify");
  cleaner.removeAllHooks();
  cleaner.addHook("afterSanitizeAttributes", (node) => {
    if (node.nodeName === "IFRAME" && !YOUTUBE.test(node.getAttribute("src") ?? "")) node.remove();
    // 새 탭으로 연다. 이 탭에서 열면 쓰던 화면을 떠나고 로그인 정보가 블로그의 광고 스크립트와 섞인다
    if (node.nodeName === "A" && !node.getAttribute("href")?.startsWith("#")) {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener");
    }
  });
  return (html: string) => cleaner.sanitize(html, { ADD_TAGS: ["iframe"], ADD_ATTR: ["allow", "allowfullscreen", "frameborder", "target"] });
}

let cleaner: ReturnType<typeof loadCleaner> | undefined;

/** 블로그와 같은 코드로 그린다. 로그인 정보가 있는 화면이라 스크립트는 걸러 낸다 */
export async function renderPreview({ body, imagePath, math, mermaid }: PreviewSource) {
  const [clean, { attributes }, { expandLiquid }, { renderMarkdown }, diagram, formula] = await Promise.all([
    (cleaner ??= loadCleaner()),
    import("@/lib/markdown/kramdown/render"),
    import("@/lib/markdown/liquid"),
    import("@/lib/markdown/render"),
    mermaid && body.includes("mermaid") ? import("@/lib/markdown/diagram") : undefined,
    math ? import("@/lib/markdown/math") : undefined,
  ]);
  const image = ({ src = "", ...attrs }: Attrs) => `<img${attributes({ src: toImageUrl(src), ...attrs, alt: attrs.alt ?? "" })} />`;
  const html = renderMarkdown(expandLiquid(body, imagePath, "이 글"), { image, diagram: diagram?.renderDiagram });
  return clean(formula ? formula.renderMath(html) : html);
}

export const hasKatex = (html: string) => html.includes('class="katex"');
