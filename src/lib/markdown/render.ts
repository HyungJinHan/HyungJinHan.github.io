import { t } from "@/lib/i18n";
import type { renderDiagram } from "./diagram";
import { highlight } from "./highlight";
import { attributes, escapeHtml, renderKramdown, type CodeBlock } from "./kramdown/render";
import type { Attrs } from "./kramdown/types";
import { languageName } from "./languages";

/** 블로그는 저장소의 파일을 보고, 글 관리의 미리보기는 브라우저에서 같은 것을 그린다 */
export type RenderOptions = {
  image: (attrs: Attrs) => string;
  /** 없으면 mermaid 코드도 코드 상자로 보인다 */
  diagram?: typeof renderDiagram;
  /** 글 관리의 미리보기만 켠다. 본문의 몇 번째 줄인지 적어 둔다 */
  lines?: boolean;
};

const COPY_BUTTON = `<button type="button" class="code-copy" data-copy aria-label="${t("코드 복사")}"></button>`;

function renderCode({ code, lang, attrs: { file, class: names, ...attrs } }: CodeBlock, drawDiagram: RenderOptions["diagram"]) {
  const diagram = lang === "mermaid" && drawDiagram?.(code);
  if (diagram) return `<div class="diagram"${attributes({ "data-line": attrs["data-line"] })} style="--width: ${diagram.width}px">${diagram.svg}</div>\n`;
  const text = code.replace(/\n+$/, "");
  const lines = text.split("\n").map((_, index) => index + 1).join("\n");
  return `<figure${attributes({ ...attrs, class: ["code-block", names].filter(Boolean).join(" ") })}>
<figcaption>${escapeHtml(file ?? languageName(lang))}${COPY_BUTTON}</figcaption>
<div class="code-body"><span class="code-lines" aria-hidden="true">${lines}</span><pre><code>${highlight(text, lang)}</code></pre></div>
</figure>\n`;
}

/** 넓은 표는 화면을 넓히지 않고 상자 안에서 옆으로 민다 */
const wrapTables = (html: string) =>
  html.replace(/<table/g, '<div class="table-wrapper"><table').replace(/<\/table>/g, "</table></div>");

/** 보기 하나. 같은 목록에서는 하나만 고른다 */
const renderChoice = (html: string, group: number) => `<label><input type="radio" name="choice-${group}" /><span>${html}</span></label>`;

export const renderMarkdown = (markdown: string, { image, diagram, lines }: RenderOptions) =>
  wrapTables(renderKramdown(markdown, { code: (block) => renderCode(block, diagram), image, choice: renderChoice, lines }));
