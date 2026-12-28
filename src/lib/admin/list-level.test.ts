import { expect, test } from "vitest";
import { renderKramdown } from "@/lib/markdown/kramdown/render";
import { continueLine } from "./continue-line";
import type { Edit } from "./edit-lines";
import { moveIn, moveOut, readMoves } from "./list-level";

/** | 는 커서나 고른 글자의 양 끝 */
function run(marked: string, edit: typeof moveIn) {
  const from = marked.indexOf("|");
  const last = marked.lastIndexOf("|");
  const source = marked.replaceAll("|", "");
  const result: Edit | null = edit(source, { from, to: last === from ? from : last - 1 });
  if (!result) return marked;
  const value = source.slice(0, result.range.from) + result.text + source.slice(result.range.to);
  const { select } = result;
  if (select.from === select.to) return `${value.slice(0, select.from)}|${value.slice(select.from)}`;
  return `${value.slice(0, select.from)}|${value.slice(select.from, select.to)}|${value.slice(select.to)}`;
}
const tab = (marked: string) => run(marked, moveIn);
const back = (marked: string) => run(marked, moveOut);
const enter = (marked: string) => run(marked.replace("|", "\n|"), (source, { from }) => continueLine(source, from));

test("번호를 들여 쓰면 1부터 다시 세고 뒤의 번호를 당긴다", () => {
  expect(tab("1. 가\n2. |")).toBe("1. 가\n    1. |");
  expect(tab("1. 가\n2. 나|\n3. 다")).toBe("1. 가\n    1. 나|\n2. 다");
  expect(tab("1. 가\n    1. 나\n2. 다|")).toBe("1. 가\n    1. 나\n    2. 다|");
  expect(tab("1. 가\n    1. 나\n    2. 다|")).toBe("1. 가\n    1. 나\n        1. 다|");
  expect(tab("1. 가\n|2. 나\n3. 다|\n4. 라")).toBe("1. 가\n|    1. 나\n    2. 다|\n2. 라");
});

test("내어 쓰면 바깥 번호를 잇는다", () => {
  expect(back("1. 가\n    1. 나\n    2. |")).toBe("1. 가\n    1. 나\n2. |");
  expect(back("1. 가\n    1. 나|\n    2. 다\n2. 라")).toBe("1. 가\n2. 나|\n    1. 다\n3. 라");
  expect(back("1. 가\n   1. 나\n      1. 다|")).toBe("1. 가\n   1. 나\n   2. 다|");
  expect(back("5. 가|")).toBe("5. 가|");
});

test("들여 쓰고 내어 쓰면 처음으로 돌아온다", () => {
  for (const text of ["1. 가\n2. 나|\n3. 다", "> 1. 가\n> 2. 나|\n> 3. 다", "3. 가\n4. 나|", "- 가\n- 나|"]) expect(back(tab(text))).toBe(text);
});

test("더 들어갈 곳이 없으면 그대로 둔다", () => {
  expect(tab("1. 가|\n2. 나")).toBe("1. 가|\n2. 나");
  expect(tab("1. 가\n    1. 나|")).toBe("1. 가\n    1. 나|");
  expect(tab("글\n\n1. 가|")).toBe("글\n\n1. 가|");
});

test("이미 쓴 칸 수와 번호 쓰는 버릇을 따른다", () => {
  expect(tab("1. 가\n   1. 나\n2. 다|")).toBe("1. 가\n   1. 나\n   2. 다|");
  expect(tab("1. 가\n  2. 나|")).toBe("1. 가\n    1. 나|");
  expect(tab("1. 가\n1. 나\n1. 다|\n1. 라")).toBe("1. 가\n1. 나\n    1. 다|\n1. 라");
  expect(tab("- 가\n1. 나|")).toBe("- 가\n  1. 나|");
});

test("다른 목록의 번호는 건드리지 않는다", () => {
  expect(tab("5. 가\n6. 나|\n\n글\n\n7. 다")).toBe("5. 가\n    1. 나|\n\n글\n\n7. 다");
  expect(tab("1. 가\n    3. 안\n2. 나\n3. 다|\n4. 라")).toBe("1. 가\n    3. 안\n2. 나\n    1. 다|\n3. 라");
});

test("점 목록과 보통 글, 코드는 하던 대로 두 칸이다", () => {
  expect(tab("- 가\n- 나|")).toBe("- 가\n  - 나|");
  expect(back("- 가\n  - 나|")).toBe("- 가\n- 나|");
  expect(tab("- 가|")).toBe("  - 가|");
  expect(tab("글|")).toBe("  글|");
  expect(back("  글|")).toBe("글|");
  expect(tab("```\n1. 가\n2. 나|\n```")).toBe("```\n1. 가\n  2. 나|\n```");
});

test("Tab 과 Enter 로 쓴 목록은 미리보기에서도 단계로 나뉜다", () => {
  let text = "1. 가|";
  const type = (word: string) => (text = text.replace("|", `${word}|`));
  const step = (key: (marked: string) => string, word: string) => ((text = key(text)), type(word));
  text = enter(text);
  step(tab, "나");
  text = enter(text);
  step(tab, "다");
  text = enter(text);
  type("라");
  text = enter(text);
  step(back, "마");
  text = enter(text);
  text = back(text);
  step(back, "바");
  expect(text).toBe("1. 가\n    1. 나\n        1. 다\n        2. 라\n    2. 마\n2. 바|");
  const flat = renderKramdown(text.replace("|", "")).replace(/\n/g, "");
  expect(flat).toBe("<ol><li>가<ol><li>나<ol><li>다</li><li>라</li></ol></li><li>마</li></ol></li><li>바</li></ol>");
  const tenth = renderKramdown(tab("9. 가\n10. 나\n11. 다|").replace("|", "")).replace(/\n/g, "");
  expect(tenth).toBe("<ol><li>가</li><li>나<ol><li>다</li></ol></li></ol>");
});

test("목록을 쓰는 동안에만 옮길 수 있는지 알려 준다", () => {
  const at = (marked: string) => readMoves(marked.replace("|", ""), { from: marked.indexOf("|"), to: marked.indexOf("|") });
  expect(at("1. 가|\n2. 나")).toEqual({ in: false, out: false });
  expect(at("1. 가\n2. |")).toEqual({ in: true, out: false });
  expect(at("1. 가\n    1. 나|")).toEqual({ in: false, out: true });
  expect(at("- 가\n- [ ] 나|")).toEqual({ in: true, out: false });
  expect(at("글|\n1. 가")).toBeNull();
  expect(at("```\n1. 가|\n```")).toBeNull();
});
