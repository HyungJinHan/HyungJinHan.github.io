import { matchLines } from "./match";

/** 같은 곳을 나도 고치고 새 버전도 고쳤다. line 은 내 파일의 줄 번호 */
export type Clash = { line: number; mine: string[]; theirs: string[] };
export type Part = string[] | Clash;

const isEqual = (a: string[], b: string[]) => a.length === b.length && a.every((line, index) => line === b[index]);
export const isClash = (part: Part): part is Clash => !Array.isArray(part);

/** 원본에서 내가 바꾼 줄과 새 버전이 바꾼 줄을 합친다. 한쪽만 바꾼 곳은 바꾼 쪽을 쓴다 */
export function merge(base: string, mine: string, theirs: string): Part[] {
  const [origin, left, right] = [base, mine, theirs].map((text) => text.split("\n"));
  const [toLeft, toRight] = [matchLines(origin, left), matchLines(origin, right)];
  const parts: Part[] = [];
  const add = (lines: string[]) => {
    const last = parts.at(-1);
    if (last && !isClash(last)) last.push(...lines);
    else if (lines.length) parts.push([...lines]);
  };
  let [o, l, r] = [0, 0, 0];
  const settle = (oEnd: number, lEnd: number, rEnd: number) => {
    const [was, my, their] = [origin.slice(o, oEnd), left.slice(l, lEnd), right.slice(r, rEnd)];
    if (isEqual(my, was) || isEqual(my, their)) add(their);
    else if (isEqual(their, was)) add(my);
    else parts.push({ line: l + 1, mine: my, theirs: their });
  };
  origin.forEach((line, index) => {
    if (toLeft[index] < 0 || toRight[index] < 0) return;
    settle(index, toLeft[index], toRight[index]);
    add([line]);
    [o, l, r] = [index + 1, toLeft[index] + 1, toRight[index] + 1];
  });
  settle(origin.length, left.length, right.length);
  return parts;
}

export type Pick = "mine" | "theirs";

/** 겹친 곳마다 고른 것으로 채운다 */
export const join = (parts: Part[], pick: (index: number) => Pick) =>
  parts.flatMap((part, index) => (isClash(part) ? part[pick(index)] : part)).join("\n");
