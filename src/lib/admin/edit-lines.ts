import type { Range } from "./insert";

/** range 자리를 text 로 바꾸고 select 를 고른다 */
export type Edit = { range: Range; text: string; select: Range };

/** 고른 글자가 걸친 줄 전체. 다음 줄 맨 앞에서 끝나면 그 줄은 넣지 않는다 */
function linesAt(source: string, { from, to }: Range): Range {
  const last = to > from && source[to - 1] === "\n" ? to - 1 : to;
  const end = source.indexOf("\n", last);
  return { from: source.lastIndexOf("\n", from - 1) + 1, to: end < 0 ? source.length : end };
}

/** 고른 줄을 바꾼다. 고른 글자가 없으면 커서를 보던 글자 옆에 둔다 */
function changeLines(source: string, selected: Range, change: (text: string) => string, caretShift?: number): Edit | null {
  const range = linesAt(source, selected);
  const old = source.slice(range.from, range.to);
  const text = change(old);
  if (text === old) return null;
  const caret = Math.min(range.from + text.length, Math.max(range.from, selected.from + (caretShift ?? text.length - old.length)));
  const isCaret = selected.from === selected.to;
  return { range, text, select: isCaret ? { from: caret, to: caret } : { from: range.from, to: range.from + text.length } };
}

export const indent = (source: string, selected: Range) =>
  changeLines(source, selected, (text) => (text.includes("\n") ? text.replace(/^(?=.)/gm, "  ") : `  ${text}`));

export const outdent = (source: string, selected: Range) => changeLines(source, selected, (text) => text.replace(/^(?: {1,2}|\t)/gm, ""));

const COMMENT = /^(\s*)<!-- ?([^]*?) ?-->$/;

export function toggleComment(source: string, selected: Range) {
  const { from, to } = linesAt(source, selected);
  const isComment = COMMENT.test(source.slice(from, to));
  return changeLines(
    source,
    selected,
    (text) => (isComment ? text.replace(COMMENT, "$1$2") : text.replace(/^(\s*)([^]*)$/, "$1<!-- $2 -->")),
    isComment ? -5 : 5,
  );
}

export function moveLines(source: string, selected: Range, direction: "up" | "down"): Edit | null {
  const { from, to } = linesAt(source, selected);
  const isUp = direction === "up";
  if (isUp ? from === 0 : to === source.length) return null;
  const lines = source.slice(from, to);
  const next = linesAt(source, isUp ? { from: from - 1, to: from - 1 } : { from: to + 1, to: to + 1 });
  const other = source.slice(next.from, next.to);
  const shift = isUp ? next.from - from : next.to - to;
  return {
    range: { from: Math.min(from, next.from), to: Math.max(to, next.to) },
    text: isUp ? `${lines}\n${other}` : `${other}\n${lines}`,
    select: { from: selected.from + shift, to: Math.min(selected.to, to) + shift },
  };
}

/** 이미 굵은 글씨면 푼다 */
export function removeBold(source: string, { from, to }: Range): Edit | null {
  if (from === to || source.slice(from - 2, from) !== "**" || source.slice(to, to + 2) !== "**") return null;
  return { range: { from: from - 2, to: to + 2 }, text: source.slice(from, to), select: { from: from - 2, to: to - 2 } };
}
