export type DiffLine = { kind: "same" | "add" | "remove"; text: string; /** 바뀐 뒤의 줄 번호 */ number?: number };

/** 이보다 많이 다르면 한 줄씩 맞춰 보지 않고 통째로 바뀐 것으로 본다 */
const LIMIT = 4_000_000;
const CONTEXT = 3;

const toLines = (text: string) => (text ? text.replace(/\n$/, "").split("\n") : []);

function compare(before: string[], after: string[]): DiffLine[] {
  const remove = (text: string): DiffLine => ({ kind: "remove", text });
  const add = (text: string): DiffLine => ({ kind: "add", text });
  const width = after.length + 1;
  if (before.length * after.length > LIMIT) return [...before.map(remove), ...after.map(add)];
  /** 여기부터 끝까지 같은 줄이 몇 개인지 */
  const same = new Uint16Array((before.length + 1) * width);
  for (let i = before.length - 1; i >= 0; i--) {
    for (let j = after.length - 1; j >= 0; j--) {
      same[i * width + j] =
        before[i] === after[j] ? same[(i + 1) * width + j + 1] + 1 : Math.max(same[(i + 1) * width + j], same[i * width + j + 1]);
    }
  }
  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < before.length && j < after.length) {
    if (before[i] === after[j]) {
      lines.push({ kind: "same", text: before[i++] });
      j++;
    } else if (same[(i + 1) * width + j] >= same[i * width + j + 1]) lines.push(remove(before[i++]));
    else lines.push(add(after[j++]));
  }
  return [...lines, ...before.slice(i).map(remove), ...after.slice(j).map(add)];
}

/** 달라진 줄과 그 앞뒤 몇 줄. 떨어져 있는 곳은 덩어리로 나눈다 */
export function diffLines(before: string, after: string): DiffLine[][] {
  const a = toLines(before);
  const b = toLines(after);
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  let tail = 0;
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
  const toSame = (text: string): DiffLine => ({ kind: "same", text });
  let number = 0;
  const lines = [
    ...b.slice(0, head).map(toSame),
    ...compare(a.slice(head, a.length - tail), b.slice(head, b.length - tail)),
    ...b.slice(b.length - tail).map(toSame),
  ].map((line) => (line.kind === "remove" ? line : { ...line, number: ++number }));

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
