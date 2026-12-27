import { afterEach, expect, test, vi } from "vitest";
import { applyContent, planAll } from "./batch";
import { defaultMessage, groupMessage, isPrivate, toChanges } from "./changes";
import { BLANK } from "./document";
import { createStarterId, isStarter } from "./drafts";
import { editPath, readRoute, startPath } from "./route";
import { loadStarters, outlineOf, readStarter, startFrom, starterPath, toChoices } from "./starters";

const source = (title: string, body = "## 제목\n\n### 부제목\n") => `---\ntitle: ${title}\ndescription: ""\ncategories: []\ntags: []\npublished: false\n---\n\n${body}`;
const FILE = "_templates/basic.md";
const blobs: Record<string, string> = { ko: source("기본 틀"), en: source("Basic"), plain: "## 머리말 없이\n" };
const files = [{ path: FILE, sha: "ko" }, { path: "_templates/basic.en.md", sha: "en" }];
const starters = files.map((file) => readStarter(file, blobs[file.sha]));
const draft = (id: string, title: string, sha?: string) => ({ id, sha, savedAt: 1, document: { ...BLANK, title, body: "본문\n" } });
const upload = async (changes: ReturnType<typeof toChanges>) => {
  vi.stubGlobal("fetch", async (url: string) => new Response(blobs[url.split("/").at(-1)!]));
  const { planned, changed } = await planAll(changes, { files, posts: [], photos: new Map() }, "t", { isFinal: true });
  return { changed, starters: applyContent({ posts: [], samples: [], starters }, planned).starters! };
};
afterEach(() => vi.unstubAllGlobals());

test("폴더의 md 파일을 틀로 읽는다. 머리말이 없어도 된다", async () => {
  vi.stubGlobal("fetch", async (url: string) => new Response(blobs[url.split("/").at(-1)!]));
  const found = await loadStarters("t", [...files, { path: "_templates/내-틀.md", sha: "plain" }, { path: "_posts/a.md", sha: "ko" }]);
  expect(found.map(({ title }) => title).sort()).toEqual(["Basic", "기본 틀", "내-틀"].sort());
  expect(found.find(({ title }) => title === "내-틀")?.document.body).toBe("## 머리말 없이\n");
});

test("화면의 언어로 쓴 틀을 보이고, 고친 것과 새로 만든 것도 함께 보인다", () => {
  expect(toChoices(starters, [], "ko").map(({ id, title, outline }) => [id, title, outline])).toEqual([[FILE, "기본 틀", "제목 · 부제목"]]);
  expect(toChoices(starters, [], "en").map(({ id, title, saved }) => [id, title, saved?.id])).toEqual([["_templates/basic.en.md", "Basic", FILE]]);
  const id = createStarterId();
  expect(toChoices(starters, [draft(FILE, "고친 틀", "ko"), draft(id, "")], "ko").map(({ title, changed, saved }) => [title, changed, saved?.sha])).toEqual([["고친 틀", true, "ko"], ["이름 없는 틀", true, undefined]]);
});

test("코드 안의 # 는 제목으로 보지 않는다", () => {
  expect(outlineOf("```sh\n# 주석\n```\n\n## 제목")).toBe("제목");
  expect(outlineOf("\n본문만")).toBe("본문만");
});

test("틀의 이름과 주소는 글로 옮기지 않는다", () => {
  expect(startFrom({ ...starters[0].document, tags: ["태그"], published: true })).toMatchObject({ title: "", slug: "", tags: ["태그"], published: false, body: "## 제목\n\n### 부제목\n" });
  expect(readRoute(startPath("new-1", FILE))).toMatchObject({ id: "new-1", from: FILE, find: undefined });
  expect(readRoute(editPath("new-1"))).toMatchObject({ from: undefined });
});

test("새 틀은 이름으로 파일을 만들고 게시일을 적지 않는다", async () => {
  const [change] = toChanges(starters, [draft(createStarterId(), "주관식 문제")], []);
  expect([change.kind, isPrivate(change), defaultMessage(change)]).toEqual(["new", false, "docs: 주관식 문제 틀 추가"]);
  const { changed, starters: next } = await upload([change]);
  expect(changed.map(({ path }) => path)).toEqual(["_templates/주관식-문제.md"]);
  expect(changed[0].content).not.toContain("date:");
  expect(next.map(({ title }) => title)).toContain("주관식 문제");
  expect(starterPath("Basic", files)).toBe("_templates/basic-2.md");
  expect(isStarter("new-1")).toBe(false);
});

test("고치면 그 파일만 바꾸고, 지우면 번역도 함께 지운다", async () => {
  const [edit] = toChanges(starters, [draft(FILE, "내 틀", "ko")], []);
  const edited = await upload([edit]);
  expect(edited.changed.map(({ path }) => path)).toEqual([FILE]);
  expect(edited.starters.map(({ title }) => title).sort()).toEqual(["Basic", "내 틀"].sort());
  const [removal] = toChanges(starters, [], [{ id: FILE, sha: "ko", savedAt: 1 }]);
  const removed = await upload([removal]);
  expect(removed.changed.map(({ path, content }) => [path, content])).toEqual(files.map(({ path }) => [path, null]));
  expect(removed.starters).toEqual([]);
  expect(groupMessage([edit, removal])).toBe("docs: 내 틀, 기본 틀 수정");
});
