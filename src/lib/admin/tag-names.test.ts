import { expect, test } from "vitest";
import { countTags, toTagChoices } from "./tag-names";

const USED = [
  { categories: ["CS", "Network"], tags: ["cs", "network", "http"] },
  { categories: ["CS", "Network"], tags: ["cs", "network"] },
  { categories: ["CS", "Data Structure"], tags: ["cs", "tree"] },
  { categories: ["Design"], tags: ["pattern"] },
  { categories: ["Design"], tags: ["pattern", "pattern"] },
];
const names = (main: string, sub = "") => countTags(USED, main, sub).map(({ name, count, isNear }) => `${name} ${count}${isNear ? " 가까움" : ""}`);

test("같은 카테고리의 글이 쓴 태그를 앞에 둔다", () => {
  expect(names("CS", "Data Structure")).toEqual(["cs 3 가까움", "tree 1 가까움", "network 2", "pattern 2", "http 1"]);
  expect(names("CS")).toEqual(["cs 3 가까움", "network 2 가까움", "http 1 가까움", "tree 1 가까움", "pattern 2"]);
  expect(names("")).toEqual(["cs 3", "network 2", "pattern 2", "http 1", "tree 1"]);
});

test("새로 만든 태그 다음에 묶음을 나누고, 찾는 동안에는 나누지 않는다", () => {
  const rows = (word: string, main = "CS", tags = ["new", "cs"]) =>
    toTagChoices(countTags(USED, main, main && "Data Structure"), tags, word).map(({ name, kind, group }) => [name, kind, group].filter(Boolean).join(" "));
  expect(rows("")).toEqual(["new used", "cs used near", "tree used", "network used other", "pattern used", "http used"]);
  expect(rows("", "")).toEqual(["new used", "cs used", "network used", "pattern used", "http used", "tree used"]);
  expect(rows("t")).toEqual(["tree used", "network used", "pattern used", "http used", "t new"]);
});
