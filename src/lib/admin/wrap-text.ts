import type { Edit } from "./edit-lines";
import type { Range } from "./insert";
import { readLines } from "./lines";
import { isOutside, writeLink } from "./link-text";

/** 고른 글자의 양쪽에 붙일 글자. 맥의 한글 자판은 ` 자리에서 ₩ 를 넣는다 */
const PAIRS: Record<string, [open: string, close: string]> = {
  "`": ["`", "`"],
  "₩": ["`", "`"],
  "(": ["(", ")"],
  "[": ["[", "]"],
  "{": ["{", "}"],
  '"': ['"', '"'],
  "'": ["'", "'"],
};

/** 제목, 목록, 인용의 머리 */
const HEAD = /^\s*(?:(?:#{1,6}|>|[-*+]|\d{1,3}[.)])[ \t]+(?:\[[ xX]\][ \t]+)?)*/;
const ADDRESS = /^https?:\/\/\S+$/i;
/** 링크와 사진, 태그, 글 안의 코드. 이 안에 링크를 넣으면 문법이 깨진다 */
const CLOSED = /!?\[(?:\\.|\[[^\]\n]*\]|[^[\]\\\n])*\]\([^\n]*?\)|<[^<>\n]+>|(`+)[^\n]*?\1/g;

const isCode = (source: string, at: number) => {
  const kind = readLines(source.slice(0, at)).at(-1)?.kind;
  return kind === "code" || kind === "fence";
};

/** 고른 것에서 앞뒤 빈칸과 줄의 머리를 뺀 자리. 줄을 통째로 고르면 머리까지 들어온다 */
function pickText(source: string, { from, to }: Range): Range | null {
  const picked = source.slice(from, to);
  const isLineStart = from === 0 || source[from - 1] === "\n";
  const head = isLineStart && !isCode(source, from) ? HEAD.exec(picked)![0].length : picked.length - picked.trimStart().length;
  const text = picked.slice(head).trim();
  if (!text) return null;
  const start = from + head + picked.slice(head).indexOf(text);
  return { from: start, to: start + text.length };
}

/** 고른 글자의 양쪽에 짝을 붙이고, 이어서 더 감쌀 수 있게 그대로 골라 둔다 */
export function wrapSelected(source: string, selected: Range, typed: string): Edit | null {
  const pair = Object.hasOwn(PAIRS, typed) ? PAIRS[typed] : undefined;
  const range = pair && pickText(source, selected);
  if (!range) return null;
  const text = source.slice(range.from, range.to);
  return { range, text: `${pair[0]}${text}${pair[1]}`, select: { from: range.from + 1, to: range.to + 1 } };
}

/** 글자를 고르고 주소를 붙여넣으면 링크로 만든다. 주소를 주소로 바꾸거나 코드 안이면 그대로 붙인다 */
export function linkSelected(source: string, selected: Range, pasted: string): Edit | null {
  const url = pasted.trim();
  if (selected.from === selected.to || !ADDRESS.test(url) || !URL.canParse(url)) return null;
  const range = pickText(source, selected);
  if (!range || isCode(source, range.to)) return null;
  const name = source.slice(range.from, range.to);
  if (name.includes("\n") || ADDRESS.test(name)) return null;

  const lineStart = source.lastIndexOf("\n", range.from - 1) + 1;
  const [line] = source.slice(lineStart).split("\n", 1);
  for (const { 0: raw, 1: tick, index } of line.matchAll(CLOSED)) {
    const from = lineStart + index;
    const to = from + raw.length;
    // 코드나 태그를 통째로 고른 것은 링크의 이름이 될 수 있다
    const isInside = range.from >= from && range.to <= to && !(tick && range.from === from && range.to === to);
    const isCut = range.from < to && range.to > from && !(range.from <= from && range.to >= to);
    const isLink = range.from < to && range.to > from && /^!?\[/.test(raw);
    if (isInside || isCut || isLink) return null;
  }
  const text = writeLink({ name, url, isNewWindow: isOutside(url) });
  const end = range.from + text.length;
  return { range, text, select: { from: end, to: end } };
}
