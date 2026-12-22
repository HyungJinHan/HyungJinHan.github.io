export type LineKind = "text" | "heading" | "quote" | "attribute" | "fence" | "code" | "image";

const FENCE = /^\s*(```|~~~)/;

function kindOf(line: string): LineKind {
  if (/^#{1,6} /.test(line)) return "heading";
  if (/^>/.test(line)) return "quote";
  if (/^\{:/.test(line)) return "attribute";
  return /^!\[/.test(line) ? "image" : "text";
}

/** 본문을 줄로 나누고 줄마다 무엇인지 적는다. 쓰는 동안 색을 입히는 데만 쓴다 */
export function readLines(source: string): { text: string; kind: LineKind }[] {
  let fence: string | null = null;
  return source.split("\n").map((text) => {
    const mark = FENCE.exec(text)?.[1];
    if (mark && (!fence || fence === mark)) {
      fence = fence ? null : mark;
      return { text, kind: "fence" };
    }
    return { text, kind: fence ? "code" : kindOf(text) };
  });
}
