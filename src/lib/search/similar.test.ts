import { expect, test } from "vitest";
import { commonStart, findSimilar } from "./similar";

const items = ["tree", "heap", "observer", "aws-saa-1", "정보처리기사-실기-정리-6"].map((name) => ({ name }));
const find = (wrong: string) => findSimilar(items, wrong)?.name;

test("한두 글자 틀린 주소에서 글을 찾는다", () => {
  expect(find("tre")).toBe("tree");
  expect(find("obsever")).toBe("observer");
  expect(find("정보처리기사-실기정리6")).toBe("정보처리기사-실기-정리-6");
});

test("날짜나 .html 이 붙은 주소도 찾는다", () => {
  expect(find("2024-07-23-tree.html")).toBe("tree");
});

test("닮은 글이 없으면 찾지 않는다", () => {
  expect(find("kubernetes")).toBeUndefined();
  expect(find("")).toBeUndefined();
});

test("처음부터 같은 부분", () => {
  expect(commonStart("tre", "tree")).toBe("tre");
  expect(commonStart("abc", "xyz")).toBe("");
});
