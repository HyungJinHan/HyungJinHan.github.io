import type { Edit } from "./edit-lines";
import { readLines } from "./lines";

/** 인용과 목록의 머리. 인용 안의 목록, 할 일 목록도 함께 읽는다 */
const MARK = /^(\s*(?:> ?)*)(?:([-*+])( +)(\[[ xX]\] +)?|(\d{1,3})([.)])( +))?/;
const RULE = /^\s*([-*_])(?:\s*\1){2,}\s*$/;
const ATTRIBUTE = /^\{:[^\n]*\}[ \t]*(?=\n|$)/;

/** Enter 로 줄을 바꾼 다음, 위 줄이 인용이나 목록이면 같은 머리를 붙인다. 내용이 없던 줄이면 머리를 지우고 끝낸다 */
export function continueLine(source: string, caret: number): Edit | null {
  const from = source.lastIndexOf("\n", caret - 2) + 1;
  const line = source.slice(from, caret - 1);
  const kind = readLines(source.slice(0, caret)).at(-2)?.kind;
  if (kind === "code" || kind === "fence" || RULE.test(line)) return null;
  const [head, quote, bullet, space, task, number, dot, gap] = MARK.exec(line)!;
  if (!quote.includes(">") && !bullet && !number) return null;

  const isLineEnd = caret === source.length || source[caret] === "\n";
  if (!line.slice(head.length).trim() && isLineEnd) return withNumbers(source, leave(source, from, caret), caret, head, Number(number) + 1, -1);
  const next = bullet ? `${bullet}${space}${task ? "[ ] " : ""}` : number ? `${Number(number) + 1}${dot}${gap}` : "";
  const text = quote + next;
  const end = caret + text.length;
  const edit = { range: { from: caret, to: caret }, text, select: { from: end, to: end } };
  return withNumbers(source, edit, caret, head, Number(number) + 1, 1);
}

/** 번호 목록 가운데에 줄을 넣거나 빼면 이어지는 번호도 함께 바꾼다. 1. 만 되풀이해 쓴 목록은 그대로 둔다 */
function withNumbers(source: string, edit: Edit, caret: number, head: string, first: number, step: 1 | -1): Edit {
  const [, quote, , , , number, dot] = MARK.exec(head)!;
  if (!number) return edit;
  const from = Math.max(source.indexOf("\n", caret) + 1 || source.length, edit.range.to);
  let at = from;
  let expected = first;
  let changed = "";
  let to = from;
  for (const line of source.slice(from).split("\n")) {
    const [, itsQuote, , , , itsNumber, itsDot] = MARK.exec(line)!;
    const isItem = itsNumber && itsQuote === quote && itsDot === dot;
    if (isItem && Number(itsNumber) !== expected) break;
    // 안쪽에 들여 쓴 줄과 빈 줄은 지나간다
    if (!isItem && line.trim() && !(line.startsWith(quote) && /^(?:\s|$)/.test(line.slice(quote.length)))) break;
    if (isItem) {
      const next = `${quote}${expected + step}${line.slice(quote.length + itsNumber.length)}`;
      changed += source.slice(to, at) + next;
      to = at + line.length;
      expected++;
    }
    at += line.length + 1;
  }
  if (!changed) return edit;
  return { ...edit, range: { from: edit.range.from, to }, text: edit.text + source.slice(edit.range.to, from) + changed };
}

/** 빈 줄을 남겨 다음 글과 나눈다. 안내 상자의 표시는 인용과 떨어지면 안 되므로 그 아래로 간다 */
function leave(source: string, from: number, caret: number): Edit {
  const [attribute] = (from > 0 && ATTRIBUTE.exec(source.slice(caret + 1))) || [];
  const text = attribute ? `${attribute}\n\n` : "\n";
  const to = attribute ? caret + 1 + attribute.length : caret;
  return { range: { from, to }, text, select: { from: from + text.length, to: from + text.length } };
}
