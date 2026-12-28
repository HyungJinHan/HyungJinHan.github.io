import { expect, test } from "vitest";
import { changeLanguage } from "@/lib/i18n";
import { BLANK, isSame, toDocument } from "./document";
import type { Draft } from "./drafts";
import { placeAfter, planInsert } from "./insert";
import { readLines } from "./lines";
import type { ManagedPost } from "./posts";
import { changesPath, commitPath, editPath, readRoute, findPath } from "./route";
import { toRows } from "./rows";
import { searchAll, searchSymbols, SYMBOLS, typedOf } from "./symbols";
import { findSlash, searchSyntax, SYNTAX, bundleSyntax } from "./syntax";

const heading = { before: "## ", text: "제목", after: "", block: true };
const bold = { before: "**", text: "굵게", after: "**" };

test("덩어리 문법은 앞줄과 띄우고, 고른 글자는 남긴다", () => {
  expect(planInsert("글", { from: 1, to: 1 }, heading)).toEqual({ value: "\n\n## 제목\n", select: { from: 6, to: 8 } });
  expect(planInsert("글\n\n", { from: 3, to: 3 }, heading).value).toBe("## 제목\n");
  expect(planInsert("가나다", { from: 1, to: 2 }, bold)).toEqual({ value: "**나**", select: { from: 3, to: 4 } });
  expect(planInsert("a /굵", { from: 2, to: 4 }, bold, false).value).toBe("**굵게**");
});

test("문법 안내에서 고른 덩어리는 쓰던 문단 다음에 넣는다", () => {
  expect(placeAfter("> 내용\n{: .prompt-info}\n\n다음", 4, heading).from).toBe(21);
  expect(placeAfter("한 줄", 1, heading).from).toBe(3);
  expect(placeAfter("한 줄", 1, bold).from).toBe(1);
});

test("/ 는 줄 앞이나 빈칸 뒤에서만 메뉴를 연다", () => {
  expect(findSlash("글\n/표", 4)).toEqual({ from: 2, query: "표" });
  expect(findSlash("/ ", 2)).toBeNull();
  expect(findSlash("https://a", 9)).toBeNull();
  expect(findSlash("2024/01", 7)).toBeNull();
});

test("문법은 영어나 다른 말로도 찾는다", () => {
  expect(searchSyntax(SYNTAX, "footnote").map(({ name }) => name)).toEqual(["각주"]);
  expect(searchSyntax(SYNTAX, "안내상자")).toHaveLength(4);
  expect(searchSyntax(SYNTAX, "사진").map(({ name }) => name)).toContain("이미지");
  expect(searchSyntax(SYNTAX, "없는 말")).toEqual([]);
});

test("코드 안의 # 은 제목이 아니다", () => {
  expect(readLines("# 제목\n```sh\n# 설명\n```\n> 인용").map(({ kind }) => kind)).toEqual(["heading", "fence", "code", "fence", "quote"]);
});

test("글의 위치에 한글과 괄호가 있어도 주소로 오간다", () => {
  const id = "_posts/other/2025-11-12-실기-(1)?.md";
  expect(readRoute(editPath(id))).toEqual({ screen: "edit", id });
  expect(readRoute(editPath(id, "tags"))).toEqual({ screen: "edit", id, part: "tags" });
  expect(readRoute(changesPath(id))).toEqual({ screen: "changes", id });
  expect(readRoute(changesPath())).toEqual({ screen: "changes", id: "" });
  expect(readRoute(commitPath("8b8dba2"))).toEqual({ screen: "commit", sha: "8b8dba2" });
  expect(readRoute("#/edit/%")).toEqual({ screen: "list" });
});

test("새 글은 비공개로 맨 위에, 고치던 글은 제자리에 둔다", () => {
  const post = (file: string, status: ManagedPost["status"]): ManagedPost => ({ file, sha: "1", done: file !== "c", title: file, categories: ["A"], tags: [], date: "2025.01.01", url: "", links: [], status });
  const draft = (id: string, title: string): Draft => ({ id, savedAt: 1, document: { ...BLANK, title } });
  const rows = toRows([post("a", "published"), post("b", "private"), post("c", "private")], [draft("a", "고친 제목"), draft("new-1", "")]);
  expect(rows.map(({ title, status, writing, changed, sha }) => [title, status, writing, changed, sha])).toEqual([
    ["제목 없는 글", "private", true, true, undefined],
    ["고친 제목", "published", false, true, "1"],
    ["b", "private", false, false, "1"],
    ["c", "private", true, false, "1"],
  ]);
});

test("저장했다가 꺼낸 글도 원래와 같다고 본다", () => {
  const document = toDocument("---\ntitle: t\ndescription: d\ncategories: [A]\ntags: []\n---\n\n본문\n", "slug");
  expect(document).toMatchObject({ slug: "slug", body: "본문\n", published: true });
  expect(isSame(JSON.parse(JSON.stringify(document)), document)).toBe(true);
  expect(isSame({ ...document, body: "" }, document)).toBe(false);
});

test("본문에서 찾은 말을 주소에 담아 연다", () => {
  const id = "_posts/개발/2026-01-01-글.md";
  expect(readRoute(findPath(id, "a/b 스푸핑"))).toMatchObject({ screen: "edit", id, find: "a/b 스푸핑", part: undefined });
});

test("/ 는 여는 괄호 뒤에서도 열리고 링크의 주소에서는 열리지 않는다", () => {
  expect(findSlash("다음 (/1", 6)).toEqual({ from: 4, query: "1" });
  expect(findSlash("[글](/posts", 11)).toBeNull();
});

test("특수문자를 번호, 자음, 이름, 비슷한 기호로 찾는다", () => {
  const first = (query: string) => searchAll(SYNTAX, query)[0]?.name;
  expect(["1", "2", "10", "ㄱ", "->", "곱하기", "이상", "참고"].map(first)).toEqual(["①", "②", "⑩", "㉠", "→", "×", "≥", "※"]);
  expect(searchSymbols("화살표")).toHaveLength(8);
  expect(searchSymbols("오른쪽화살표").map(({ name }) => name)).toEqual(["→"]);
  expect(searchSymbols("특수문자").length).toBeGreaterThan(60);
  // 이름이 같은 문법이 있으면 문법이 먼저다
  expect(first("주의")).toBe("안내 상자 · 주의");
  expect(first("표")).toBe("표");
  expect(searchAll(SYNTAX, "")).toHaveLength(SYNTAX.length);
});

test("특수문자 아래에 적힌 말을 치면 그 글자가 나온다", async () => {
  for (const language of ["ko", "en", "ja"] as const) {
    await changeLanguage(language);
    const missing = SYMBOLS.filter((item) => {
      const typed = typedOf(item);
      return findSlash(`/${typed}`, typed.length + 1)?.query !== typed || !searchAll(SYNTAX, typed).includes(item);
    });
    expect(missing.map(({ name }) => `${language} ${name}`)).toEqual([]);
  }
  await changeLanguage("ko");
});

test("비슷한 문법을 한 줄로 묶어도 빠지는 것이 없다", () => {
  const rows = bundleSyntax(SYNTAX);
  expect(rows).toHaveLength(18);
  expect(rows.flatMap(({ items }) => items.map(({ item }) => item))).toEqual(SYNTAX);
  expect(rows.find(({ name }) => name === "강조")?.items.map(({ kind }) => kind)).toEqual(["굵게", "기울임", "밑줄", "색", "취소선"]);
});
