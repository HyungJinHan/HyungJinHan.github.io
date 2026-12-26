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

/** 강조하는 글자. _ 는 뒤에 조사가 붙으면 기울어지지 않아 * 로 바꾼다. ~ 는 하나로는 뜻이 없어 처음부터 둘을 붙인다 */
const MARKS: Record<string, string> = { "*": "*", _: "*", "~": "~~" };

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

/**
 * 고른 글자를 강조한다. 강조는 줄이나 항목을 넘어가지 못해 줄마다 따로 붙인다.
 * * 는 한 번 더 누르면 굵은 글씨가 되고, ~ 는 두 번 눌러도 한 번 누른 것과 같다.
 */
function markSelected(source: string, { from, to }: Range, mark: string): Edit | null {
  const kinds = readLines(source).map(({ kind }) => kind);
  const first = source.slice(0, from).split("\n").length - 1;
  let start = from;
  const ranges = source.slice(from, to).split("\n").flatMap((line, index) => {
    const range = ["text", "heading", "quote"].includes(kinds[first + index]) ? pickText(source, { from: start, to: start + line.length }) : null;
    start += line.length + 1;
    return range ?? [];
  });
  if (!ranges.length) return null;
  const range = { from: ranges[0].from, to: ranges.at(-1)!.to };
  let end = range.from;
  const text = ranges
    .map((part) => {
      const inner = source.slice(part.from, part.to);
      const isMarked =
        mark === "~~" &&
        ((inner.length > 4 && inner.startsWith(mark) && inner.endsWith(mark)) || (source.slice(0, part.from).endsWith(mark) && source.startsWith(mark, part.to)));
      const before = source.slice(end, part.from);
      end = part.to;
      return before + (isMarked ? inner : `${mark}${inner}${mark}`);
    })
    .join("");
  // 여러 줄이면 붙인 것까지 골라 두어야 다시 눌렀을 때 줄마다 붙는다
  const inset = ranges.length === 1 && text.length > range.to - range.from ? mark.length : 0;
  return { range, text, select: { from: range.from + inset, to: range.from + text.length - inset } };
}

/** 고른 글자의 양쪽에 짝을 붙이고, 이어서 더 감쌀 수 있게 그대로 골라 둔다 */
export function wrapSelected(source: string, selected: Range, typed: string): Edit | null {
  if (Object.hasOwn(MARKS, typed)) return markSelected(source, selected, MARKS[typed]);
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
