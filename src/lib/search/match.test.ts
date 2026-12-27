import { expect, test } from "vitest";
import { excerptOfSource, linesOf, search, toWords, type SearchItem } from "./match";

const item = (title: string, text = "", tags: string[] = []): SearchItem => ({
  title,
  text,
  tags,
  categories: [],
  url: `/posts/${title}/`,
});
const titles = (items: SearchItem[], query: string) => search(items, query).map(({ title }) => title);

test("제목, 태그, 본문 순으로 앞에 온다", () => {
  const items = [item("가", "트리 이야기"), item("나", "", ["트리"]), item("트리")];
  expect(titles(items, "트리")).toEqual(["트리", "나", "가"]);
});

test("낱말로 시작하는 것이 낱말 속에 든 것보다 앞에 온다", () => {
  const items = [item("가", "스트리밍 서비스"), item("나", "스트리밍과 트리 구조")];
  expect(titles(items, "트리")).toEqual(["나", "가"]);
  expect(search(items, "트리")[0].excerpt).toBe("스트리밍과 트리 구조");
});

test("낱말이 모두 있는 글만 찾고 대소문자는 가리지 않는다", () => {
  const items = [item("트리 (Tree)", "이진"), item("그래프", "이진")];
  expect(titles(items, "TREE 이진")).toEqual(["트리 (Tree)"]);
});

test("치는 중인 낱자는 빼고 찾는다", () => {
  expect(toWords("이진 트ㄹ")).toEqual(["이진", "트"]);
  expect(toWords("ㅌ")).toEqual([]);
});

test("미리보기는 찾은 낱말 가까이에서 시작한다", () => {
  const [result] = search([item("글", `${"앞말 ".repeat(50)}트리 뒷말`)], "트리");
  expect(result.excerpt).toMatch(/^…(앞말 )+트리 뒷말$/);
});

test("관리자의 미리보기는 문법을 빼고, 문법 안에서 찾았으면 그대로 보인다", () => {
  const source = '#### 공격\n- IP <span class="blud">스푸핑</span>';
  expect(excerptOfSource(source, "스푸핑")).toBe("공격 IP 스푸핑");
  expect(excerptOfSource(source, "blud")).toContain('class="blud"');
});

test("본문에서 찾은 자리마다 한 줄씩, 가까운 것은 한 줄로 보인다", () => {
  expect(linesOf("트리와 트리", ["트리"])).toEqual(["트리와 트리"]);
  const lines = linesOf(`트리 ${"가 ".repeat(60)}트리`, ["트리"]);
  expect(lines).toHaveLength(2);
  expect(lines[1]).toMatch(/^…(?:가 |가| )+트리$/);
  expect(linesOf("없음", ["트리"])).toEqual([]);
});
