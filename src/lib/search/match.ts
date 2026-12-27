import { findAll } from "./find";
import { toPlainText } from "./text";

export type SearchItem = { title: string; url: string; categories: string[]; tags: string[]; text: string };
export type SearchResult = SearchItem & { excerpt: string };

const LIMIT = 20;
const WORD_START_BONUS = 3;
const LETTER = /[\p{L}\p{N}]/u;
const EXCERPT_BEFORE = 20;
const EXCERPT_LENGTH = 140;
/** 한글을 치는 중에 낱자만 남은 끝 글자(«트ㄹ»)는 빼고 찾는다 */
const UNFINISHED = /[ㄱ-ㅎㅏ-ㅣ]+$/;

export const toWords = (query: string) =>
  query.normalize("NFC").toLowerCase().trim().replace(UNFINISHED, "").split(/\s+/).filter(Boolean);

/** 모든 낱말이 들어 있는 글을 제목 · 태그와 카테고리 · 본문 순으로 앞에 둔다. 점수가 같으면 받은 순서(최신순) */
export function search(items: SearchItem[], query: string, limit = LIMIT): SearchResult[] {
  const words = toWords(query);
  if (words.length === 0) return [];
  return items
    .map((item) => ({ item, score: scoreOf(item, words) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => ({ ...item, excerpt: excerptOf(item.text, words) }));
}

function scoreOf({ title, categories, tags, text }: SearchItem, words: string[]) {
  const fields: [string, number][] = [
    [title.toLowerCase(), 1000],
    [[...tags, ...categories].join("\n").toLowerCase(), 100],
    [text.toLowerCase(), 1],
  ];
  let total = 0;
  for (const word of words) {
    const field = fields.find(([value]) => value.includes(word));
    if (!field) return 0;
    total += field[1] * (indexOfWord(field[0], word) >= 0 ? WORD_START_BONUS : 1);
  }
  return total;
}

/** 낱말이 시작하는 자리. «트리»를 찾을 때 «스트리밍»보다 «트리 구조»를 앞에 두기 위한 것 */
function indexOfWord(text: string, word: string) {
  let index = text.indexOf(word);
  while (index > 0 && LETTER.test(text[index - 1])) index = text.indexOf(word, index + 1);
  return index;
}

const LINE_BEFORE = 14;
const LINE_LENGTH = 70;

/** 본문에서 찾은 자리마다 한 줄. 한 줄에 여러 번 나오면 한 번만 */
export function linesOf(text: string, words: string[]) {
  const lines: string[] = [];
  let end = 0;
  for (const { from } of findAll(text, words)) {
    if (from < end) continue;
    const start = Math.max(0, from - LINE_BEFORE);
    end = start + LINE_LENGTH;
    lines.push((start > 0 ? "…" : "") + text.slice(start, end));
  }
  return lines;
}

/** 줄 앞의 제목, 목록, 인용 표시 */
const LINE_MARK = /^[ \t]*(?:#{1,6}|[-*>]|\d+\.)[ \t]+/gm;

/** 마크다운으로 쓴 본문의 미리보기. 문법은 빼고 보이되, 문법 안에서 찾았으면 그대로 보인다 */
export function excerptOfSource(source: string, word: string) {
  const plain = toPlainText(source.replace(LINE_MARK, ""));
  return excerptOf(plain.toLowerCase().includes(word) ? plain : source.replace(/\s+/g, " "), [word]);
}

/** 본문에서 찾은 낱말의 조금 앞부터 자른다. 본문에 없으면 처음부터. */
function excerptOf(text: string, words: string[]) {
  const lower = text.toLowerCase();
  const positions = words.map((word) => {
    const start = indexOfWord(lower, word);
    return start >= 0 ? start : lower.indexOf(word);
  });
  const found = positions.filter((index) => index >= 0);
  const index = found.length > 0 ? Math.min(...found) : 0;
  if (index <= EXCERPT_BEFORE) return text.slice(0, EXCERPT_LENGTH);
  const from = index - EXCERPT_BEFORE;
  const space = text.indexOf(" ", from);
  const start = space >= 0 && space < index ? space + 1 : from;
  return `…${text.slice(start, start + EXCERPT_LENGTH)}`;
}
