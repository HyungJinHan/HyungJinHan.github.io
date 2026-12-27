import { expect, test } from "vitest";
import { findAll, replaceAll, splitFound } from "./find";

test("대소문자를 가리지 않고, 기호는 글자 그대로 찾는다", () => {
  expect(findAll("Tree tree 트리", "tree")).toEqual([{ from: 0, to: 4 }, { from: 5, to: 9 }]);
  expect(findAll("a.b a+b **가**", "**")).toEqual([{ from: 8, to: 10 }, { from: 11, to: 13 }]);
  expect(findAll("a.b axb", "a.b")).toHaveLength(1);
  expect(findAll("글", "")).toEqual([]);
});

test("찾은 자리를 모두 바꾸고, 바꿀 글자의 $ 는 그대로 넣는다", () => {
  const text = 'class="blud" 와 Blud';
  expect(replaceAll(text, findAll(text, "blud"), "blue")).toBe('class="blue" 와 blue');
  expect(replaceAll("가나가", findAll("가나가", "가"), "$&")).toBe("$&나$&");
  expect(replaceAll("가나", findAll("가나", "가"), "")).toBe("나");
});

test("찾은 낱말과 나머지로 나누고, 겹치면 긴 낱말로 찾는다", () => {
  expect(splitFound("이진 트리구조", ["트리", "트리구조"])).toEqual([{ text: "이진 " }, { text: "트리구조", from: 3 }]);
  expect(splitFound("글", "없음")).toEqual([{ text: "글" }]);
});
