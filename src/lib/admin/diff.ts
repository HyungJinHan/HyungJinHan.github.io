import { matchLines } from "../update/match";

export type DiffLine = { kind: "same" | "add" | "remove"; text: string; /** 바뀐 뒤의 줄 번호 */ number?: number };

const CONTEXT = 3;

const toLines = (text: string) => (text ? text.replace(/\n$/, "").split("\n") : []);

function compare(before: string[], after: string[]): DiffLine[] {
  const lines: DiffLine[] = [];
  let shown = 0;
  const addUntil = (end: number) => {
    while (shown < end) lines.push({ kind: "add", text: after[shown++] });
  };
  matchLines(before, after).forEach((pair, index) => {
    if (pair < 0) return lines.push({ kind: "remove", text: before[index] });
    addUntil(pair);
    lines.push({ kind: "same", text: before[index] });
    shown++;
  });
  addUntil(after.length);
  return lines;
}

/** 달라진 줄과 그 앞뒤 몇 줄. 떨어져 있는 곳은 덩어리로 나눈다 */
export function diffLines(before: string, after: string): DiffLine[][] {
  let number = 0;
  const lines = compare(toLines(before), toLines(after)).map((line) => (line.kind === "remove" ? line : { ...line, number: ++number }));

  const chunks: DiffLine[][] = [];
  let shown = 0;
  lines.forEach(({ kind }, index) => {
    if (kind === "same") return;
    const start = Math.max(shown, index - CONTEXT);
    if (!chunks.length || start > shown) chunks.push([]);
    const end = Math.min(lines.length, index + CONTEXT + 1);
    chunks.at(-1)!.push(...lines.slice(start, end));
    shown = Math.max(shown, end);
  });
  return chunks;
}
