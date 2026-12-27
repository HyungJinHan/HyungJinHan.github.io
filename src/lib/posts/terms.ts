import { nameOf } from "@/lib/i18n";
import type { ExplorerFolder, ExplorerPost } from "./explorer-tree";
import { categoryPath, tagPath } from "./paths";

export type TermName = { kind: "category" | "tag"; /** 주소에 쓰는 이름 */ name: string; /** 고른 언어로 부르는 이름 */ label: string; count: number };

export const termPath = ({ kind, name }: Pick<TermName, "kind" | "name">) => (kind === "category" ? categoryPath : tagPath)(name);

export const postsIn = ({ folders, posts }: ExplorerFolder): ExplorerPost[] => [...posts, ...folders.flatMap(postsIn)];

/** 하위 카테고리까지 한 줄로. depth 는 몇 번째 아래인지 */
export const foldersIn = (folders: ExplorerFolder[], depth = 0): { folder: ExplorerFolder; depth: number }[] =>
  folders.flatMap((folder) => [{ folder, depth }, ...foldersIn(folder.folders, depth + 1)]);

/** 카테고리와 태그 전부. 여러 곳에 같은 이름의 카테고리가 있으면 화면이 하나이므로 합친다 */
export function toTerms(folders: ExplorerFolder[], tags: { name: string; count: number }[], language: string): TermName[] {
  const counts = new Map<string, number>();
  for (const { folder } of foldersIn(folders)) counts.set(folder.name, (counts.get(folder.name) ?? 0) + folder.count);
  const toTerm = (kind: TermName["kind"]) => ([name, count]: [string, number]) => ({ kind, name, label: nameOf(name, language), count });
  return [...[...counts].map(toTerm("category")), ...tags.map(({ name, count }): [string, number] => [name, count]).map(toTerm("tag"))];
}

const matches = ({ name, label }: TermName, word: string) => name.toLowerCase().includes(word) || label.toLowerCase().includes(word);

/** 이름에 낱말이 모두 든 것. 이름이 그 낱말로 시작하는 것, 글이 많은 것 순 */
export function findTerms(terms: TermName[], words: string[]) {
  if (words.length === 0) return [];
  const starts = ({ name, label }: TermName) => Number([name, label].some((text) => text.toLowerCase().startsWith(words[0])));
  return terms.filter((term) => words.every((word) => matches(term, word))).sort((a, b) => starts(b) - starts(a) || b.count - a.count);
}

export type MonthCount = { /** 2025-11 */ id: string; month: number; count: number };

/** 글이 있는 해와 달, 최근 것부터 */
export function toYears(posts: { date: string }[]): { year: string; count: number; months: MonthCount[] }[] {
  const months = [...Map.groupBy(posts, ({ date }) => date.slice(0, 7))].sort(([a], [b]) => (a < b ? 1 : -1));
  return [...Map.groupBy(months, ([month]) => month.slice(0, 4))].map(([year, items]) => ({
    year,
    count: items.reduce((sum, [, { length }]) => sum + length, 0),
    months: items.map(([month, { length }]) => ({ id: month.replace(".", "-"), month: Number(month.slice(5)), count: length })),
  }));
}
