import katex from "katex";

/** 수식으로 읽지 않는 곳 | \[블록\] | $한 줄$ | \(한 줄\) | \eqref{이름} */
const MATH =
  /<(pre|code|svg|script|style)\b[\s\S]*?<\/\1>|\\\[([\s\S]+?)\\\]|\$([^$<]+)\$|\\\(([\s\S]+?)\\\)|\\eqref\{([^}]+)\}/g;
const LABEL = /\\label\{([^}]+)\}/g;
const ENTITIES: Record<string, string> = { "&lt;": "<", "&gt;": ">", "&amp;": "&", "&quot;": '"' };

/** 이보다 길면 좁은 화면에서 줄을 바꿀 수 있게 한다 */
const LONG = 24;

const decode = (html: string) => html.replace(/&(?:lt|gt|amp|quot);/g, (entity) => ENTITIES[entity]);

/** 잘못 쓴 수식이 있어도 배포를 멈추지 않고 그 자리에 원문을 보인다 */
const draw = (tex: string, displayMode: boolean) =>
  katex.renderToString(decode(tex), { displayMode, throwOnError: false, strict: false });

/** 글 HTML 안의 수식을 그려 둔다. 구분 기호는 예전 사이트(MathJax)와 같다 */
export function renderMath(html: string) {
  // 예시 코드에 적힌 \label 은 세지 않는다
  const blocks = [...html.matchAll(MATH)].map(([, , block]) => block ?? "").join("");
  const labels = new Map([...blocks.matchAll(LABEL)].map(([, name], index) => [name, index + 1]));
  return html.replace(MATH, (source, skipped, block, dollar, inline, reference) => {
    if (skipped) return source;
    if (reference) return labels.has(reference) ? `(${labels.get(reference)})` : source;
    // KaTeX 에는 \label 이 없어 번호로 바꾼다
    if (block) {
      const tex = block.replace(LABEL, (_: string, name: string) => `\\tag{${labels.get(name)}}`);
      return `<div class="math">${draw(tex, true)}</div>`;
    }
    // $O(n$$...$$)$ 처럼 겹쳐 쓴 것은 하나로 본다
    const tex: string = dollar ? dollar.replace(/\\[()]/g, "") : inline;
    return tex.length > LONG ? `<span class="math-long">${draw(tex, false)}</span>` : draw(tex, false);
  });
}

export const hasMath = (html: string) => html.includes('class="katex"');
