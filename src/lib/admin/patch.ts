import { diffLines, type DiffLine } from "./diff";

const MARK = { same: " ", add: "+", remove: "-" };
const KIND = { " ": "same", "+": "add", "-": "remove" } as const;

/** GitHub 이 알려 준 달라진 부분을 줄로 나눈다. 떨어져 있는 곳은 덩어리로 나뉘어 온다 */
export function parsePatch(patch: string): DiffLine[][] {
  const chunks: DiffLine[][] = [];
  let number = 0;
  for (const line of patch.split("\n")) {
    const head = /^@@ -\S+ \+(\d+)\S* @@/.exec(line);
    if (head) {
      number = Number(head[1]);
      chunks.push([]);
      continue;
    }
    // 끝에 붙는 «\ No newline at end of file»은 파일의 내용이 아니다
    const kind = KIND[line[0] as keyof typeof KIND];
    if (!kind) continue;
    const text = line.slice(1).replace(/\r$/, "");
    chunks.at(-1)?.push(kind === "remove" ? { kind, text } : { kind, text, number: number++ });
  }
  return chunks;
}

/** 체험할 때 GitHub 과 같은 모양으로 만든다 */
export function toPatch(before: string, after: string) {
  const chunks = diffLines(before, after);
  const count = (wanted: DiffLine["kind"]) => chunks.flat().filter(({ kind }) => kind === wanted).length;
  const patch = chunks.map((lines) => [`@@ -0,0 +${lines.find(({ number }) => number)?.number ?? 0} @@`, ...lines.map(({ kind, text }) => MARK[kind] + text)].join("\n")).join("\n");
  return { additions: count("add"), deletions: count("remove"), patch: patch || undefined };
}
