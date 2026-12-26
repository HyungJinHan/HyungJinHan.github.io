export type NameCount = { name: string; count?: number };

/** 이미 쓴 카테고리와 글 수를 글이 많은 순서로 모은다. main 을 주면 그 안의 작은 카테고리를 모은다 */
export function countNames(used: string[][], main?: string): NameCount[] {
  const counts = new Map<string, number>();
  for (const [first, second] of used) {
    const name = main === undefined ? first : first === main ? second : undefined;
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** 대소문자와 띄어쓰기, 줄표만 다르면 같은 이름으로 본다 */
const plain = (name: string) => name.toLowerCase().replace(/[\s_-]+/g, "");

export const findSame = (options: NameCount[], text: string) =>
  options.find(({ name }) => name === text.trim()) ?? options.find(({ name }) => plain(name) === plain(text));

/** 입력하는 동안 Enter 로 고를 줄. 이름이 같은 것이 있으면 그것을, 없으면 맨 위의 것을 고른다 */
export function firstChoice(options: NameCount[], word: string) {
  if (!word.trim()) return -1;
  const same = findSame(options, word)?.name;
  return Math.max(0, toChoices({ options, value: "", word, canClear: false }).findIndex(({ name }) => name === same));
}

export type Choice = NameCount & { kind: "used" | "new" | "none" };

/** 펼친 목록에 나올 것. word 는 찾거나 새로 만들려고 입력한 글자 */
export function toChoices({ options, value, word, canClear }: { options: NameCount[]; value: string; word: string; canClear: boolean }): Choice[] {
  const text = word.trim();
  if (text) {
    const found = options.filter(({ name }) => plain(name).includes(plain(text)));
    return [...found.map((option) => ({ ...option, kind: "used" }) as const), ...(findSame(options, text) ? [] : [{ name: text, kind: "new" } as const])];
  }
  const isNew = value !== "" && !options.some(({ name }) => name === value);
  return [
    ...(canClear && value ? [{ name: "", kind: "none" } as const] : []),
    ...[...(isNew ? [{ name: value }] : []), ...options].map((option) => ({ ...option, kind: "used" }) as const),
  ];
}
