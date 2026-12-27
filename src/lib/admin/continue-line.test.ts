import { expect, test } from "vitest";
import { continueLine } from "./continue-line";

/** | 는 커서. Enter 를 누른 다음의 모습을 돌려준다 */
function enter(marked: string) {
  const at = marked.indexOf("|");
  const source = `${marked.slice(0, at)}\n${marked.slice(at + 1)}`;
  const edit = continueLine(source, at + 1);
  if (!edit) return `${source.slice(0, at + 1)}|${source.slice(at + 1)}`;
  const value = source.slice(0, edit.range.from) + edit.text + source.slice(edit.range.to);
  return `${value.slice(0, edit.select.from)}|${value.slice(edit.select.from)}`;
}

test("인용과 목록은 다음 줄에도 머리를 붙인다", () => {
  expect(enter("> 첫 줄|")).toBe("> 첫 줄\n> |");
  expect(enter("> 앞|뒤\n\n끝")).toBe("> 앞\n> |뒤\n\n끝");
  expect(enter("> > 겹친 것|")).toBe("> > 겹친 것\n> > |");
  expect(enter("- 하나|")).toBe("- 하나\n- |");
  expect(enter("  * 안쪽|")).toBe("  * 안쪽\n  * |");
  expect(enter("9. 아홉|")).toBe("9. 아홉\n10. |");
  expect(enter("- [x] 끝난 일|")).toBe("- [x] 끝난 일\n- [ ] |");
  expect(enter("> - 인용 안|")).toBe("> - 인용 안\n> - |");
});

test("내용 없는 줄에서는 머리를 지우고 빈 줄 다음에서 이어 쓴다", () => {
  expect(enter("> 첫 줄\n> |")).toBe("> 첫 줄\n\n|");
  expect(enter("> 첫 줄\n>|\n\n끝")).toBe("> 첫 줄\n\n|\n\n끝");
  expect(enter("- 하나\n- |")).toBe("- 하나\n\n|");
  expect(enter("1. 하나\n2. |")).toBe("1. 하나\n\n|");
});

test("안내 상자는 표시와 떨어지지 않게 그 아래에서 끝낸다", () => {
  expect(enter("> 내용|\n{: .prompt-info}\n")).toBe("> 내용\n> |\n{: .prompt-info}\n");
  expect(enter("> 내용\n> |\n{: .prompt-info}\n")).toBe("> 내용\n{: .prompt-info}\n\n|\n");
  expect(enter("> 내용\n> |\n{: .prompt-info}\n\n다음")).toBe("> 내용\n{: .prompt-info}\n\n|\n\n다음");
});

test("다른 줄과 코드 안에서는 그대로 줄만 바꾼다", () => {
  for (const text of ["보통 글|", "|> 줄 맨 앞", "-붙은 글|", "2026. 12월|", "---|", "- - -|", "**굵게**|", "# 제목|", "```sh\n> 코드|\n```", "```sh\n- 코드|\n```"]) expect(enter(text)).toBe(text.replace("|", "\n|"));
});

test("번호 목록 가운데에 넣거나 빼면 뒤의 번호도 바꾼다", () => {
  expect(enter("1. 가|\n2. 나\n3. 다\n\n끝")).toBe("1. 가\n2. |\n3. 나\n4. 다\n\n끝");
  expect(enter("1. 가|나\n2. 다")).toBe("1. 가\n2. |나\n3. 다");
  expect(enter("1. 가|\n\n   설명\n\n2. 나\n   - 안쪽\n   1. 안쪽 번호\n3. 다")).toBe("1. 가\n2. |\n\n   설명\n\n3. 나\n   - 안쪽\n   1. 안쪽 번호\n4. 다");
  expect(enter("> 1. 가|\n> 2. 나\n\n2. 다른 목록")).toBe("> 1. 가\n> 2. |\n> 3. 나\n\n2. 다른 목록");
  expect(enter("1. 가\n2. |\n3. 나\n4. 다")).toBe("1. 가\n\n|\n2. 나\n3. 다");
  expect(enter("4. 넷|\n{: .choices}")).toBe("4. 넷\n5. |\n{: .choices}");
});

test("이어지지 않는 번호와 다른 목록은 건드리지 않는다", () => {
  for (const rest of ["1. 나\n1. 다", "5. 나", "문단\n2. 나", "```\n2. 코드\n```", "   2. 안쪽"]) expect(enter(`1. 가|\n${rest}`)).toBe(`1. 가\n2. |\n${rest}`);
});
