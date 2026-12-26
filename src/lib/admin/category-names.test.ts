import { expect, test } from "vitest";
import { countNames, findSame, firstChoice, toChoices } from "./category-names";

const USED = [["CS", "Network"], ["CS", "Data Structure"], ["CS", "Network"], ["Design"], ["DevOps", "AWS"], []];

test("큰 카테고리는 글이 많은 순서로, 작은 카테고리는 고른 것 안에서만 모은다", () => {
  expect(countNames(USED)).toEqual([{ name: "CS", count: 3 }, { name: "Design", count: 1 }, { name: "DevOps", count: 1 }]);
  expect(countNames(USED, "CS")).toEqual([{ name: "Network", count: 2 }, { name: "Data Structure", count: 1 }]);
  expect(countNames(USED, "Design")).toEqual([]);
  expect(countNames(USED, "")).toEqual([]);
});

test("대소문자나 띄어쓰기만 다르면 이미 있는 이름으로 본다", () => {
  const options = countNames(USED, "CS");
  expect(findSame(options, " data-structure ")?.name).toBe("Data Structure");
  expect(findSame(options, "data")).toBeUndefined();
  expect(findSame([{ name: "Web" }, { name: "WEB" }], "WEB")?.name).toBe("WEB");
});

test("입력한 글자로 좁히고, 없는 이름이면 새로 만들기를 맨 아래에 둔다", () => {
  const options = countNames(USED, "CS");
  const names = (word: string, value = "") => toChoices({ options, value, word, canClear: true }).map(({ name, kind }) => `${kind}:${name}`);
  expect(names("")).toEqual(["used:Network", "used:Data Structure"]);
  expect(names("net")).toEqual(["used:Network", "new:net"]);
  expect(names("data structure")).toEqual(["used:Data Structure"]);
  expect(names("", "Network")).toEqual(["none:", "used:Network", "used:Data Structure"]);
  expect(names("", "OS")).toEqual(["none:", "used:OS", "used:Network", "used:Data Structure"]);
});

test("Enter 는 이름이 같은 것을 먼저 고른다", () => {
  const options = [{ name: "Web Server" }, { name: "WEB" }];
  expect(firstChoice(options, "web")).toBe(1);
  expect(firstChoice(options, "we")).toBe(0);
  expect(firstChoice(options, "server room")).toBe(0);
  expect(firstChoice(options, " ")).toBe(-1);
});
