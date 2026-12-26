import { expect, test } from "vitest";
import type { Edit } from "./edit-lines";
import { linkSelected, wrapSelected } from "./wrap-text";

/** « » 는 고른 자리. 바꾼 다음의 모습을 돌려주고, 그대로 두면 null */
function run(marked: string, change: (source: string, range: { from: number; to: number }) => Edit | null) {
  const from = marked.indexOf("«");
  const to = marked.indexOf("»") - 1;
  const source = marked.replace(/[«»]/g, "");
  const edit = change(source, { from, to });
  if (!edit) return null;
  const value = source.slice(0, edit.range.from) + edit.text + source.slice(edit.range.to);
  const { select } = edit;
  return select.from === select.to ? `${value.slice(0, select.from)}|${value.slice(select.from)}` : `${value.slice(0, select.from)}«${value.slice(select.from, select.to)}»${value.slice(select.to)}`;
}
const wrap = (marked: string, typed = "`") => run(marked, (source, range) => wrapSelected(source, range, typed));
const paste = (marked: string, url = "https://example.com/a") => run(marked, (source, range) => linkSelected(source, range, url));
const LINK = '(https://example.com/a){: target="_blank" }';

test("고른 글자의 양쪽에 짝을 붙이고 그대로 골라 둔다", () => {
  expect(wrap("노드 «node» 는")).toBe("노드 `«node»` 는");
  expect(wrap("«node»", "₩")).toBe("`«node»`");
  expect(wrap("`«node»`", "(")).toBe("`(«node»)`");
  expect(["[", "{", '"', "'"].map((typed) => wrap("«a»", typed))).toEqual(["[«a»]", "{«a»}", '"«a»"', "'«a»'"]);
});

test("앞뒤 빈칸과 줄의 머리는 감싸지 않는다", () => {
  expect(wrap("«node »는")).toBe("`«node»` 는");
  expect(wrap("«- [ ] 할 일\n»다음")).toBe("- [ ] `«할 일»`\n다음");
  expect(wrap("«> ## 제목»")).toBe("> ## `«제목»`");
  expect(wrap("```\n«- a»\n```", "(")).toBe("```\n(«- a»)\n```");
});

test("* 는 기울임, 한 번 더 누르면 굵게, ~ 는 취소선이 된다", () => {
  expect(wrap("이 «노드»는", "*")).toBe("이 *«노드»*는");
  expect(wrap("이 *«노드»*는", "*")).toBe("이 **«노드»**는");
  expect(wrap("이 «노드»는", "_")).toBe("이 *«노드»*는");
  expect(wrap("이 «노드»는", "~")).toBe("이 ~~«노드»~~는");
  expect(wrap("이 ~~«노드»~~는", "~")).toBe("이 ~~«노드»~~는");
  expect(wrap("**«노드»**", "~")).toBe("**~~«노드»~~**");
  expect(wrap("«* 항목»", "*")).toBe("* *«항목»*");
});

test("여러 줄을 고르면 줄마다 강조한다", () => {
  expect(wrap("«- 하나\n\n- 둘»", "*")).toBe("- «*하나*\n\n- *둘*»");
  expect(wrap("- «*하나*\n\n- *둘*»", "*")).toBe("- «**하나**\n\n- **둘**»");
  expect(wrap("«하나\n둘»", "~")).toBe("«~~하나~~\n~~둘~~»");
  expect(wrap("«~~하나~~\n~~둘~~»", "~")).toBe("«~~하나~~\n~~둘~~»");
  expect(wrap("«하나\n![그림](/a.png)\n둘»", "*")).toBe("«*하나*\n![그림](/a.png)\n*둘*»");
});

test("코드 상자 안에서는 강조하지 않는다", () => {
  for (const typed of ["*", "_", "~"]) expect(wrap("```\n«a»\n```", typed)).toBeNull();
});

test("고른 글자가 없거나 짝이 없는 글자는 그대로 쓴다", () => {
  expect(wrap("a«»b")).toBeNull();
  expect(wrap("a« »b")).toBeNull();
  expect(wrap("«a»", "b")).toBeNull();
  expect(wrap("«a»", "constructor")).toBeNull();
});

test("글자를 고르고 주소를 붙여넣으면 링크가 된다", () => {
  expect(paste("이 «문서»를")).toBe(`이 [문서]${LINK}|를`);
  expect(paste("«- 문서 »")).toBe(`- [문서]${LINK}| `);
  expect(paste("«`node`» 와")).toBe(`[\`node\`]${LINK}| 와`);
  expect(paste("[앞](https://a.com) «문서»")).toBe(`[앞](https://a.com) [문서]${LINK}|`);
  expect(paste("«배열[0]»")).toBe(`[배열[0]]${LINK}|`);
  expect(paste("«문서»", " https://example.com/a_(b)\n")).toBe('[문서](https://example.com/a_(b)){: target="_blank" }|');
});

test("링크로 만들 수 없는 곳에는 그대로 붙인다", () => {
  for (const marked of [
    "«»문서",
    "«https://old.com/b»",
    "[문서](«https://old.com»)",
    "[«문서»](https://old.com)",
    "![«사진»](/a.png)",
    "![사진](«/a.png»)",
    '<img src="«a.png»">',
    "코드 `a «b» c` 안",
    "«첫 줄\n둘째 줄»",
    "```\n«code»\n```",
    "«[문서](https://old.com)»",
  ])
    expect(paste(marked), marked).toBeNull();
  for (const text of ["그냥 글", "https://a.com 그리고 글", "https://a.com\nhttps://b.com", "javascript:alert(1)", "https://"]) expect(paste("«문서»", text), text).toBeNull();
});
