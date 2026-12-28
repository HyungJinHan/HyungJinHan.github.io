import { expect, test } from "vitest";
import { diffLines } from "./diff";
import { parsePatch, toPatch } from "./patch";

test("GitHub 이 알려 준 달라진 부분을 덩어리와 줄 번호로 나눈다", () => {
  const patch = ["@@ -1,3 +1,3 @@ 제목", " 가", "-나", "+다", " ", "@@ -20 +20,2 @@", " 라", "+@@ 마", "\\ No newline at end of file"].join("\n");
  expect(parsePatch(patch)).toEqual([
    [
      { kind: "same", text: "가", number: 1 },
      { kind: "remove", text: "나" },
      { kind: "add", text: "다", number: 2 },
      { kind: "same", text: "", number: 3 },
    ],
    [
      { kind: "same", text: "라", number: 20 },
      { kind: "add", text: "@@ 마", number: 21 },
    ],
  ]);
});

test("체험할 때 만든 것도 같은 모양으로 읽힌다", () => {
  const before = Array.from({ length: 30 }, (_, index) => `${index}`).join("\n");
  const after = before.replace("3\n", "셋\n").replace("\n25", "");
  const { patch, additions, deletions } = toPatch(before, after);
  expect(parsePatch(patch!)).toEqual(diffLines(before, after));
  expect([additions, deletions]).toEqual([1, 2]);
  expect(toPatch("같음", "같음").patch).toBeUndefined();
});
