export type Range = { from: number; to: number };

/** 낱말에 든 기호를 글자 그대로 찾는다 */
const escape = (word: string) => word.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");

/** 낱말이 있는 자리 전부. 대소문자는 가리지 않는다. 겹치면 긴 낱말로 찾는다 */
export function findAll(text: string, words: string | string[]): Range[] {
  const patterns = [words].flat().filter(Boolean).sort((a, b) => b.length - a.length).map(escape);
  if (!patterns.length) return [];
  return Array.from(text.matchAll(new RegExp(patterns.join("|"), "gi")), ({ index, 0: found }) => ({ from: index, to: index + found.length }));
}

/** 찾은 자리를 모두 바꾼다 */
export function replaceAll(text: string, ranges: Range[], next: string) {
  let end = 0;
  const parts = ranges.map(({ from, to }) => {
    const before = text.slice(end, from);
    end = to;
    return before + next;
  });
  return parts.join("") + text.slice(end);
}

export type Part = { text: string; /** 찾은 낱말이면 시작한 자리 */ from?: number };

/** 찾은 낱말과 나머지로 나눈다 */
export function splitFound(text: string, words: string | string[]): Part[] {
  let end = 0;
  const parts = findAll(text, words).flatMap(({ from, to }): Part[] => {
    const before = text.slice(end, from);
    end = to;
    return [{ text: before }, { text: text.slice(from, to), from }];
  });
  return [...parts, { text: text.slice(end) }].filter((part) => part.text);
}
