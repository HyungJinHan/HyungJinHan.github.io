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
export function search(items: SearchItem[], query: string): SearchResult[] {
  const words = toWords(query);
  if (words.length === 0) return [];
  return items
    .map((item) => ({ item, score: scoreOf(item, words) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, LIMIT)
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

/** 본문에서 찾은 낱말의 조금 앞부터 자른다. 본문에 없으면 처음부터 */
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
