import type { Range } from "./insert";
import { readLines } from "./lines";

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
  const range = { from: Math.min(from, next.from), to: Math.max(to, next.to) };
  const moved = isUp ? `${lines}\n${other}` : `${other}\n${lines}`;
  const kind = readLines(source.slice(0, range.from) + "가").at(-1)!.kind;
  const text = kind === "code" ? moved : keepNumbers(source.slice(range.from, range.to), moved);
  const place = (at: number) => range.from + sameColumn(moved, text, at + shift - range.from);
  return { range, text, select: { from: place(selected.from), to: place(Math.min(selected.to, to)) } };
}

const NUMBER = /^(\s*(?:> ?)*)(\d{1,3})(?=[.)] )/;

/** 번호 목록의 줄은 옮겨도 번호는 그 자리에 남긴다. 안쪽 목록은 따로 센다 */
function keepNumbers(before: string, after: string) {
  const numbers = new Map<string, string[]>();
  for (const line of before.split("\n")) {
    const [, head, number] = NUMBER.exec(line) ?? [];
    if (number) numbers.set(head, [...(numbers.get(head) ?? []), number]);
  }
  return after
    .split("\n")
    .map((line) => line.replace(NUMBER, (_, head: string) => head + numbers.get(head)!.shift()))
    .join("\n");
}

/** 번호가 한 자리에서 두 자리로 바뀌어도 커서는 보던 글자 옆에 둔다 */
function sameColumn(before: string, after: string, at: number) {
  const row = before.slice(0, at).split("\n").length - 1;
  const [old, now] = [before, after].map((text) => text.split("\n"));
  const start = (lines: string[]) => lines.slice(0, row).join("\n").length + (row ? 1 : 0);
  const column = at - start(old);
  return start(now) + (column ? Math.max(0, column + now[row].length - old[row].length) : 0);
}

/** 이미 굵은 글씨면 푼다 */
export function removeBold(source: string, { from, to }: Range): Edit | null {
  if (from === to || source.slice(from - 2, from) !== "**" || source.slice(to, to + 2) !== "**") return null;
  return { range: { from: from - 2, to: to + 2 }, text: source.slice(from, to), select: { from: from - 2, to: to - 2 } };
}
