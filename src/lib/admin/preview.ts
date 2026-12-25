import { withBase } from "@/config/base-path";
import { animateHeadings } from "@/lib/emoji";
import { t } from "@/lib/i18n";
import type { Attrs } from "@/lib/markdown/kramdown/types";
import type { PostDocument } from "./document";
import { markImages, readMark, removeMarks } from "./photos/image-text";
import { photoStore } from "./photos/store";

export type PreviewSource = Pick<PostDocument, "body" | "imagePath" | "math" | "mermaid"> & { /** 글이 아니라 정보 화면 */ isAbout?: boolean };

const PLAIN_PERCENT = /%(?![0-9A-Fa-f]{2})/g;
const YOUTUBE = /^https:\/\/www\.youtube\.com\/embed\//;

/** 옛 글의 폴더 이름에는 ? # % 가 들어 있어 그대로 쓰면 주소가 끊긴다 */
export const toImageUrl = (src: string) =>
  src.startsWith("/assets/") ? src.replace(PLAIN_PERCENT, "%25").replace(/[?#]/g, encodeURIComponent) : src;

/** 화면에 보일 사진 주소 */
export const toPhotoSrc = (path: string) => withBase(toImageUrl(path));

async function loadCleaner() {
  const { default: cleaner } = await import("dompurify");
  cleaner.removeAllHooks();
  cleaner.addHook("afterSanitizeAttributes", (node) => {
    if (node.nodeName === "IFRAME" && !YOUTUBE.test(node.getAttribute("src") ?? "")) node.remove();
    // 아직 올리지 않은 사진은 이 브라우저에 있는 것을 보인다. 걸러 내는 규칙이 blob: 주소를 막아 그 다음에 바꾼다
    if (node.nodeName === "IMG") {
      const photo = photoStore.all().get(node.getAttribute("src") ?? "");
      if (photo) node.setAttribute("src", photo.url);
    }
    // 새 탭으로 연다. 이 탭에서 열면 쓰던 화면을 떠나고 로그인 정보가 블로그의 광고 스크립트와 섞인다
    if (node.nodeName === "A" && !node.getAttribute("href")?.startsWith("#")) {
      if (node.getAttribute("target") !== "_blank") node.setAttribute("data-same-window", "");
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener");
    }
  });
  return (html: string) => cleaner.sanitize(html, { ADD_TAGS: ["iframe"], ADD_ATTR: ["allow", "allowfullscreen", "frameborder", "target"] });
}

let cleaner: ReturnType<typeof loadCleaner> | undefined;

/** 블로그와 같은 코드로 그린다. 로그인 정보가 있는 화면이라 스크립트는 걸러 낸다 */
export async function renderPreview({ body, imagePath, math, mermaid, isAbout }: PreviewSource) {
  const [clean, { attributes }, { expandLiquid }, { renderMarkdown }, diagram, formula] = await Promise.all([
    (cleaner ??= loadCleaner()),
    import("@/lib/markdown/kramdown/render"),
    import("@/lib/markdown/liquid"),
    import("@/lib/markdown/render"),
    mermaid && body.includes("mermaid") ? import("@/lib/markdown/diagram") : undefined,
    math ? import("@/lib/markdown/math") : undefined,
  ]);
  const image = ({ src = "", ...attrs }: Attrs) => {
    const { index, alt } = readMark(attrs.alt);
    return `<img${attributes({ src: toImageUrl(src), ...attrs, alt, ...(index && { "data-image": index, role: "button", tabindex: "0" }) })} />`;
  };
  const markdown = expandLiquid(markImages(body), { imagePath, name: isAbout ? t("정보") : t("이 글"), isAbout });
  const html = removeMarks(renderMarkdown(markdown, { image, diagram: diagram?.renderDiagram, lines: true }));
  const written = formula ? formula.renderMath(html) : html;
  return clean(isAbout ? animateHeadings(written) : written);
}

export const hasKatex = (html: string) => html.includes('class="katex"');
