import { indent, outdent, type Edit } from "./edit-lines";
import type { Range } from "./insert";
import { readLines } from "./lines";

/** 번호가 한 자리든 두 자리든 안쪽 목록이 되는 칸 수 */
const NUMBER_STEP = 4;
const ITEM = /^((?:\s*> ?)*)(\s*)(?:([-*+])|(\d{1,3})[.)])( +|$)/;

type Item = { at: number; outer: string; pad: number; mark: number; number: number | null; /** 안쪽 목록이 시작되는 칸 */ inner: number };

function readItem(line: string, at: number): Item | null {
  const [, outer, space, bullet, number, gap] = ITEM.exec(line) ?? [];
  if (outer === undefined || space.includes("\t")) return null;
  const width = (bullet ?? `${number}.`).length + (gap.length || 1);
  return { at, outer, pad: space.length, mark: outer.length + space.length, number: number ? Number(number) : null, inner: space.length + width };
}

/** 고른 줄이 든 목록의 항목들. 빈 줄과 안쪽에 들여 쓴 글은 지나가고, 들여 쓰지 않은 글을 만나면 끝난다 */
function readList(lines: string[], isCode: (at: number) => boolean, first: Item) {
  const isInside = (at: number) => {
    const line = lines[at];
    if (!line.trim()) return true;
    if (!line.startsWith(first.outer.trimEnd())) return false;
    const rest = line.slice(first.outer.length);
    return !rest.trim() || /^\s/.test(rest) || (!isCode(at) && readItem(line, at)?.outer === first.outer);
  };
  let from = first.at;
  let to = first.at;
  while (from > 0 && isInside(from - 1)) from--;
  while (to < lines.length - 1 && isInside(to + 1)) to++;
  return { from, to };
}

const readItems = (lines: string[], { from, to }: Range, isCode: (at: number) => boolean) =>
  lines.slice(from, to + 1).flatMap((line, index) => (isCode(from + index) ? [] : (readItem(line, from + index) ?? [])));

/** 같은 목록의 번호 항목끼리 묶는다 */
function groupNumbers(items: Item[]) {
  const groups: Item[][] = [];
  const open: { item: Item; group: Item[] }[] = [];
  for (const item of items) {
    let last: Item[] | undefined;
    while (open.length && item.pad < open.at(-1)!.item.inner) last = open.pop()!.group;
    const isNumber = item.number !== null;
    const isSame = last && (last[0].number !== null) === isNumber;
    const group = isSame ? last! : [];
    group.push(item);
    if (!isSame && isNumber) groups.push(group);
    open.push({ item, group });
  }
  return groups;
}

/** 위 항목의 안쪽으로 넣을 칸. 이미 가장 안쪽이거나 위에 항목이 없으면 null */
function innerPad(items: Item[], item: Item) {
  let sibling: number | null = null;
  for (const above of items.filter(({ at }) => at < item.at).reverse()) {
    if (above.pad > item.pad) {
      sibling = Math.min(sibling ?? above.pad, above.pad);
      continue;
    }
    if (item.pad >= above.inner) return null;
    if (sibling !== null && sibling >= above.inner) return sibling;
    return above.number === null ? above.inner : Math.max(above.inner, above.pad + NUMBER_STEP);
  }
  return null;
}

const outerPad = (items: Item[], item: Item) => items.findLast(({ at, pad }) => at < item.at && pad < item.pad)?.pad ?? null;

/** 줄을 옮긴 뒤, 항목이 드나든 목록만 번호를 다시 매긴다 */
function renumber(lines: string[], before: Item[], after: Item[], moved: Set<number>) {
  const old = groupNumbers(before);
  const keyOf = (group: Item[]) => group.map(({ at }) => at).join();
  const known = new Set(old.map(keyOf));
  const starts = new Set(old.map(([first]) => first.at));
  for (const group of groupNumbers(after)) {
    if (known.has(keyOf(group)) && !group.some(({ at }) => moved.has(at))) continue;
    const kept = group.filter(({ at }) => !moved.has(at));
    // 1. 만 되풀이해 쓴 목록은 그대로 둔다
    const step = kept.length > 1 && kept.every(({ number }) => number === 1) ? 0 : 1;
    let next = starts.has(group[0].at) && !moved.has(group[0].at) ? group[0].number! : 1;
    for (const { at, mark, number } of group) {
      lines[at] = lines[at].slice(0, mark) + next + lines[at].slice(mark + String(number).length);
      next += step;
    }
  }
}

/** 목록의 줄을 한 단계 안이나 밖으로 옮긴다. 번호 목록은 안으로 들어가면 1부터, 나오면 바깥 번호를 잇는다. 목록이 아니면 두 칸씩 옮긴다 */
function moveLevel(source: string, selected: Range, direction: "in" | "out"): Edit | null {
  const plain = () => (direction === "in" ? indent : outdent)(source, selected);
  const read = readLines(source);
  const lines = read.map(({ text }) => text);
  const isCode = (at: number) => read[at].kind === "code" || read[at].kind === "fence";
  const rowOf = (at: number) => source.slice(0, at).split("\n").length - 1;
  const top = rowOf(selected.from);
  const last = selected.to > selected.from && source[selected.to - 1] === "\n" ? selected.to - 1 : selected.to;
  const bottom = rowOf(last);
  const first = isCode(top) ? null : readItem(lines[top], top);
  if (!first) return plain();

  const list = readList(lines, isCode, first);
  const before = readItems(lines, list, isCode);
  const pad = (direction === "in" ? innerPad : outerPad)(before, first);
  // 더 들어갈 곳이 없는 번호를 들여 쓰면 목록이 깨진다
  if (pad === null) return first.number !== null && direction === "in" ? null : plain();

  const shift = pad - first.pad;
  const moved = new Set<number>();
  const next = [...lines];
  for (let at = top; at <= bottom; at++) {
    const head = lines[at].startsWith(first.outer) ? first.outer.length : 0;
    const rest = lines[at].slice(head);
    if (!rest.trim()) continue;
    next[at] = lines[at].slice(0, head) + (shift > 0 ? " ".repeat(shift) + rest : rest.slice(Math.min(-shift, rest.search(/[^ ]/))));
    moved.add(at);
  }
  renumber(next, before, readItems(next, list, isCode), moved);

  const end = next.findLastIndex((line, at) => line !== lines[at]);
  const start = next.findIndex((line, at) => line !== lines[at]);
  const offset = (texts: string[], row: number) => texts.slice(0, row).reduce((sum, line) => sum + line.length + 1, 0);
  const range = { from: offset(lines, start), to: offset(lines, end) + lines[end].length };
  const place = (at: number, row: number) => offset(next, row) + Math.max(0, at - offset(lines, row) + next[row].length - lines[row].length);
  const isCaret = selected.from === selected.to;
  const select = isCaret ? { from: place(selected.from, top), to: place(selected.from, top) } : { from: offset(next, top), to: offset(next, bottom) + next[bottom].length };
  return { range, text: next.slice(start, end + 1).join("\n"), select };
}

export const moveIn = (source: string, selected: Range) => moveLevel(source, selected, "in");
export const moveOut = (source: string, selected: Range) => moveLevel(source, selected, "out");

/** 목록을 쓰는 중이면 안과 밖으로 옮길 수 있는지. 목록이 아니면 null */
export function readMoves(source: string, selected: Range) {
  const row = source.slice(0, selected.from).split("\n").length - 1;
  const { text, kind } = readLines(source)[row];
  if (kind === "code" || kind === "fence" || !readItem(text, row)) return null;
  return { in: moveIn(source, selected) !== null, out: moveOut(source, selected) !== null };
}
