import { expect, test } from "vitest";
import { renderKramdown } from "@/lib/markdown/kramdown/render";
import { writeTable } from "./paste-table";

test("첫 줄을 제목으로 하는 표를 쓴다", () => {
  expect(writeTable([["정렬", " 시간 "], ["버블", "O(n²)"]])).toBe("| 정렬 | 시간 |\n| --- | --- |\n| 버블 | O(n²) |");
});

test("빈 줄과 끝의 빈 칸은 버리고, 모자란 칸은 채운다", () => {
  expect(writeTable([["가", "나", ""], ["", "", ""], ["1"], ["2", "3", " "]])).toBe("| 가 | 나 |\n| --- | --- |\n| 1 |  |\n| 2 | 3 |");
});

test("한 줄이나 한 칸짜리는 표로 만들지 않는다", () => {
  expect(writeTable([["가", "나"]])).toBeNull();
  expect(writeTable([["가"], ["나"]])).toBeNull();
});

test("칸 안의 문법으로 읽히는 글자는 그대로 보이고, 줄바꿈은 남는다", () => {
  const html = renderKramdown(writeTable([["a", "b"], ["x | y", "<div> 1 < 2\n둘째 줄"]])!);
  expect(html).toContain("<td>x | y</td>");
  expect(html).toContain("&lt;div&gt; 1 &lt; 2<br />둘째 줄");
});
