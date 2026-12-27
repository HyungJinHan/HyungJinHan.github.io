import { expect, test } from "vitest";
import { moveLines } from "./edit-lines";

/** | 는 커서나 고른 글자의 양 끝 */
function move(marked: string, direction: "up" | "down") {
  const from = marked.indexOf("|");
  const last = marked.lastIndexOf("|");
  const source = marked.replaceAll("|", "");
  const edit = moveLines(source, { from, to: last === from ? from : last - 1 }, direction);
  if (!edit) return marked;
  const value = source.slice(0, edit.range.from) + edit.text + source.slice(edit.range.to);
  const { select } = edit;
  if (select.from === select.to) return `${value.slice(0, select.from)}|${value.slice(select.from)}`;
  return `${value.slice(0, select.from)}|${value.slice(select.from, select.to)}|${value.slice(select.to)}`;
}

test("번호 목록의 줄을 옮겨도 번호는 순서대로 남는다", () => {
  expect(move("1. 가\n2. 나|\n3. 다", "up")).toBe("1. 나|\n2. 가\n3. 다");
  expect(move("1. |가\n2. 나", "down")).toBe("1. 나\n2. |가");
  expect(move("1. 가\n|2. 나\n3. 다|\n4. 라", "down")).toBe("1. 가\n2. 라\n|3. 나\n4. 다|");
  expect(move("9. 가|나\n10. 다", "down")).toBe("9. 다\n10. 가|나");
  expect(move("> 1. 가\n> 2. 나|", "up")).toBe("> 1. 나|\n> 2. 가");
});

test("번호가 하나뿐이거나 코드 안이면 줄만 옮긴다", () => {
  expect(move("글|\n1. 가", "down")).toBe("1. 가\n글|");
  expect(move("1. 가|\n   1. 안쪽", "down")).toBe("   1. 안쪽\n1. 가|");
  expect(move("```\n1. 가\n2. 나|\n```", "up")).toBe("```\n2. 나|\n1. 가\n```");
});
