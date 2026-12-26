import { toChoices, type Choice, type NameCount } from "./category-names";

export type Used = { categories: string[]; tags: string[] };
export type TagCount = NameCount & { /** 같은 카테고리의 글이 쓴 태그 */ isNear: boolean };

/** 이미 쓴 태그와 글 수. 같은 카테고리의 글이 쓴 것을 앞에, 나머지는 많이 쓴 순서로 */
export function countTags(used: Used[], main: string, sub: string): TagCount[] {
  const counts = new Map<string, { count: number; near: number }>();
  for (const { categories, tags } of used) {
    const isNear = main !== "" && categories[0] === main && (!sub || categories[1] === sub);
    for (const tag of new Set(tags)) {
      const { count, near } = counts.get(tag) ?? { count: 0, near: 0 };
      counts.set(tag, { count: count + 1, near: near + Number(isNear) });
    }
  }
  return [...counts]
    .sort(([a, x], [b, y]) => y.near - x.near || y.count - x.count || a.localeCompare(b))
    .map(([name, { count, near }]) => ({ name, count, isNear: near > 0 }));
}

export type TagChoice = Choice & { /** 이 줄부터 시작하는 묶음 */ group?: "near" | "other" };

/** 펼친 목록에 나올 태그. 이 글에서 새로 만든 것이 맨 위에 온다. 찾는 동안에는 묶지 않는다 */
export function toTagChoices(used: TagCount[], tags: string[], word: string): TagChoice[] {
  const made = tags.filter((tag) => !used.some(({ name }) => name === tag)).map((name) => ({ name }));
  const choices = toChoices({ options: [...made, ...used], value: "", word, canClear: false });
  const near = used.filter(({ isNear }) => isNear).length;
  if (word.trim() || !near) return choices;
  return choices.map((choice, index) => {
    if (index === made.length) return { ...choice, group: "near" };
    return index === made.length + near ? { ...choice, group: "other" } : choice;
  });
}
