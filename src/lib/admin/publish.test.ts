import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ConnectionError } from "./auth";
import { applyContent, planAll } from "./batch";
import { findBlanks } from "./blanks";
import { defaultMessage, isPrivate, removedFiles, toChanges, toAboutChange } from "./changes";
import { findLinking } from "./check";
import { followDeploy } from "./deploy";
import { diffLines } from "./diff";
import { BLANK, toDocument, type PostDocument } from "./document";
import type { Draft } from "./drafts";
import { commit, contentSha, type RepoFile } from "./github";
import { findPostLinks } from "./links";
import type { LocalPhoto } from "./photos/store";
import { assertFresh, ConflictError, makePlan } from "./plan";
import { replacePost, type ManagedPost } from "./posts";
import { toPublic } from "./settle";
import { writeSource } from "./source";
import { ABOUT_FILE, CONFIG_FILE } from "@/config/schema";
import { SAMPLE_SOURCE } from "@/config/sample";
import { parseProfile } from "@/lib/profile";
import { configSha } from "./config-sha";
import type { AboutDocument } from "./about";

const SOURCE = `---
title: 트리 (Tree)
description: 정리
categories: [Computer Science, Data Structure]
tags: [tree] # 소문자로
published: true
done: true # 직접 만든 것
image-path: /assets/img/tree # 공통 경로
image:
  path: /a.png
  lqip: data:image/gif;base64,R0
  alt: 그림
---


본문
`;
const FILE = "_posts/cs/2024-07-22-tree.md";
const read = (source = SOURCE) => toDocument(source, "tree");
const post = (change: Partial<ManagedPost> = {}): ManagedPost => ({
  file: FILE, sha: "old", title: "트리", categories: ["CS"], tags: [], date: "2024.07.22", url: "/posts/tree/", status: "published", done: true, links: [], ...change,
});
const draft = (id: string, document: PostDocument, sha?: string): Draft => ({ id, sha, savedAt: 1, document });

beforeEach(() => void vi.useFakeTimers({ now: new Date("2026-12-22T15:30:00Z"), toFake: ["Date"] }));
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("고친 항목만 바꾸고 나머지 머리말은 그대로 둔다", () => {
  expect(writeSource(SOURCE, read())).toBe(SOURCE);
  const next = { ...read(), title: "트리: 정리 #1", tags: ["tree", "2024"], done: false, math: true, image: { path: "/b.png", alt: "" }, body: "새 본문\n" };
  expect(writeSource(SOURCE, next)).toBe(
    SOURCE.replace("트리 (Tree)", "'트리: 정리 #1'")
      .replace("[tree] #", "[tree, '2024'] #")
      .replace("done: true", "done: false")
      .replace("image:\n", "math: true\nimage:\n")
      .replace("/a.png", "/b.png")
      .replace("alt: 그림", "alt: ''")
      .replace("본문", "새 본문"),
  );
});

test("이미지를 빼고 넣는다", () => {
  const without = writeSource(SOURCE, { ...read(), image: undefined });
  expect(without).toContain("image-path: /assets/img/tree # 공통 경로\n---\n\n\n본문");
  expect(writeSource(without, { ...read(without), image: { path: "/c.png", alt: "c" } })).toContain("공통 경로\nimage:\n  path: /c.png\n  alt: c\n---");
});

test("여러 줄로 쓴 값도 통째로 바꾼다", () => {
  const folded = SOURCE.replace("path: /a.png", "path: >-\n    /a.png").replace("tags: [tree] # 소문자로", "tags:\n  - tree");
  const next = { ...read(folded), tags: ["a"], image: { path: "/b.png", alt: "그림" } };
  expect(writeSource(folded, next)).toBe(SOURCE.replace("/a.png", "/b.png").replace("[tree] # 소문자로", "[a]"));
});

test("새 글의 머리말을 쓰고 다시 읽을 수 있다", () => {
  const document = { ...BLANK, title: "yes", description: "- [x] \"a\" $& 'b'", categories: ["A", "B"], slug: "s", body: "글\n" };
  const source = writeSource(null, document, "2026-12-23 00:30:00");
  expect(source).toMatch(/^---\ntitle: 'yes'\n[\s\S]+\ndate: '2026-12-23 00:30:00'\n---\n\n글\n$/);
  expect(toDocument(source, "s")).toEqual(document);
});

test("지우기로 한 글과 그 사이 바뀐 글을 알아본다", () => {
  const posts = [post(), post({ file: "b", title: "b" }), post({ file: "c", title: "c" })];
  const drafts = [draft(FILE, read(), "older"), draft("b", read(), "old"), draft("new-1", { ...BLANK, title: "n", published: true }), draft("gone", BLANK, "old")];
  const changes = toChanges(posts, drafts, [{ id: "b", sha: "old", savedAt: 1 }, { id: "없는 글", sha: "x", savedAt: 1 }]);
  expect(changes.map(({ kind, id, isStale }) => [kind, id, isStale])).toEqual([["edit", FILE, true], ["new", "new-1", false], ["new", "gone", false], ["delete", "b", false]]);
  expect(changes.map((change) => defaultMessage(change))).toEqual(["docs: 트리 (Tree) 글 수정", "docs: n 글 추가", "docs: 제목 없는 글 글 추가", "docs: b 글 삭제"]);
  expect(changes.map(isPrivate)).toEqual([false, false, true, false]);
});

const photo = (path: string, text: string): LocalPhoto => ({ path, draft: "new-1", blob: new Blob([text]), detail: "", savedAt: 1, url: "" });
const makePhotos = (...list: LocalPhoto[]) => new Map(list.map((item) => [item.path, item]));

test("새 글은 같은 카테고리의 폴더에 넣고, 쓰는 사진만 글 주소의 이름으로 올린다", async () => {
  const temporary = "/assets/img/posts/new-1/new-1-";
  const document = { ...BLANK, title: "t", slug: "bfs", categories: ["CS"], body: `![](${temporary}2.png)\n![](${temporary}1.png)`, image: { path: `${temporary}2.png`, alt: "" } };
  const [change] = toChanges([post()], [draft("new-1", document)], []);
  const files = [{ path: "assets/img/posts/bfs/bfs-1.png", sha: "x" }];
  const plan = await makePlan(change, { files, posts: [post()], photos: makePhotos(photo(`${temporary}1.png`, "1"), photo(`${temporary}2.png`, "2"), photo(`${temporary}3.png`, "3")) }, "t");
  expect(plan.files.map(({ path }) => path)).toEqual(["_posts/cs/2026-12-23-bfs.md", "assets/img/posts/bfs/bfs-2.png", "assets/img/posts/bfs/bfs-3.png"]);
  expect(plan.texts[0].after).toContain("path: /assets/img/posts/bfs/bfs-3.png");
  expect(plan.texts[0].after).toContain("![](/assets/img/posts/bfs/bfs-3.png)\n![](/assets/img/posts/bfs/bfs-2.png)\n");
  expect(plan.texts[0].after).toContain("date: '2026-12-23 00:30:00'");
});

test("이미 올라간 사진은 다시 올리지 않고, 이름만 같은 사진은 새 이름으로 올린다", async () => {
  const path = "/assets/img/posts/tree/tree-1.png";
  const document = { ...read(), body: `![](${path})` };
  vi.stubGlobal("fetch", async () => new Response(SOURCE));
  const [change] = toChanges([post()], [draft(FILE, document, "old")], []);
  const plan = async (sha: string) =>
    (await makePlan(change, { files: [{ path: path.slice(1), sha }], posts: [post()], photos: makePhotos(photo(path, "1")) }, "t")).files.map((file) => file.path);
  expect(await plan(await contentSha("1"))).toEqual([FILE]);
  expect(await plan("other")).toEqual([FILE, "assets/img/posts/tree/tree-2.png"]);
});

test("비공개로 쓰던 글은 처음 공개할 때 게시일이 정해지고, 주소를 바꾸면 옛 파일을 지운다", async () => {
  const hidden = SOURCE.replace("published: true", "published: false").replace("done: true", "done: false");
  const plan = async (source: string) => {
    vi.stubGlobal("fetch", async () => new Response(source));
    const [change] = toChanges([post()], [draft(FILE, { ...read(), slug: "tree-2" }, "old")], []);
    return makePlan(change, { files: [], posts: [post()], photos: new Map() }, "t");
  };
  const first = await plan(hidden);
  expect(first.texts[0].after).toContain("date: '2026-12-23");
  expect(first.files.map(({ path, content }) => [path, content === null])).toEqual([[FILE, true], ["_posts/cs/2024-07-22-tree-2.md", false]]);
  expect((await plan(hidden.replace("done: false", "done: true"))).texts[0].after).not.toContain("date:");
});

test("비공개로 쓰던 글을 공개로 올리면 홈 목록에도 나온다. 이미 공개된 글의 done 은 그대로 둔다", () => {
  const writing = read(SOURCE.replace("published: true", "published: false").replace("done: true", "done: false"));
  expect(read(writeSource(SOURCE, toPublic(writing, writing)))).toMatchObject({ published: true, done: true });
  expect(toPublic({ ...BLANK, title: "새 글" })).toMatchObject({ published: true, done: true });
  const unlisted = { ...writing, published: true };
  expect(toPublic(writing, unlisted)).toEqual(unlisted);
});

test("올리기 직전에 글이 바뀌었거나 주소가 겹치면 멈춘다", async () => {
  vi.stubGlobal("fetch", async () => new Response(SOURCE));
  const [change] = toChanges([post()], [draft(FILE, { ...read(), body: "새" }, "old")], []);
  const plan = await makePlan(change, { files: [], posts: [post()], photos: new Map() }, "t");
  expect(() => assertFresh(change, plan, [{ path: FILE, sha: "old" }])).not.toThrow();
  expect(() => assertFresh(change, plan, [{ path: FILE, sha: "new" }])).toThrow(ConflictError);
  expect(() => assertFresh(change, plan, [])).toThrow(ConflictError);

  const [added] = toChanges([], [draft("new-1", { ...read(), categories: ["A"] })], []);
  const next = await makePlan(added, { files: [], posts: [], photos: new Map() }, "t");
  expect(() => assertFresh(added, next, [{ path: FILE, sha: "old" }])).toThrow(ConflictError);
  expect(() => assertFresh(added, next, [])).not.toThrow();
});

test("달라진 줄과 앞뒤 세 줄만 보인다", () => {
  const before = Array.from({ length: 30 }, (_, index) => `${index + 1}`);
  const after = before.with(9, "열").toSpliced(20, 1);
  const show = diffLines(before.join("\n"), after.join("\n")).map((lines) => lines.map(({ kind, text, number }) => `${number ?? ""}${{ same: " ", add: "+", remove: "-" }[kind]}${text}`));
  expect(show).toEqual([["7 7", "8 8", "9 9", "-10", "10+열", "11 11", "12 12", "13 13"], ["18 18", "19 19", "20 20", "-21", "21 22", "22 23", "23 24"]]);
  expect(diffLines("", "a\n\nb\n").flat().map(({ kind }) => kind)).toEqual(["add", "add", "add"]);
  expect(diffLines("a\n", "a\n")).toEqual([]);
});

test("파일의 지문을 GitHub 과 똑같이 만든다", async () => {
  expect(await contentSha("hello\n")).toBe("ce013625030ba8dba906f756967f9e9ca394464a");
});

/** main 하나만 있는 가짜 GitHub */
function fakeGitHub() {
  const github = { head: "c0", files: [{ path: "a", sha: "1" }] as RepoFile[], calls: [] as string[], race: 0, lose: false, sent: {} as Record<string, unknown> };
  vi.stubGlobal("fetch", async (url: string, { method = "GET", body }: RequestInit) => {
    const path = url.replace(/^.*?\/git\//, "");
    const data = body ? JSON.parse(String(body)) : null;
    github.calls.push(`${method} ${path.split("/")[0]}`);
    const reply = (json: unknown, status = 200) => new Response(JSON.stringify(json), { status });
    if (path.startsWith("ref/")) return reply({ object: { sha: github.head } });
    if (method === "GET" && path.startsWith("commits/")) return reply({ tree: { sha: `t-${github.head}` } });
    if (method === "GET") return reply({ tree: github.files });
    if (path === "blobs") return reply({ sha: `blob:${atob(data.content)}` }, 201);
    if (path === "trees") return (github.sent = data), reply({ sha: "t1" }, 201);
    if (path === "commits") return reply({ sha: `after-${data.parents[0]}` }, 201);
    if (github.race-- > 0) return (github.head += "'"), reply({}, 422);
    github.head = data.sha;
    if (github.lose) throw new TypeError("끊김");
    return reply({});
  });
  return github;
}

test("글과 사진을 커밋 하나로 올린다. 그 사이 다른 커밋이 올라갔으면 다시 정한다", async () => {
  const github = fakeGitHub();
  github.race = 1;
  const prepare = vi.fn(async () => [{ path: "p.md", content: "글" }, { path: "old.md", content: null }, { path: "x.png", content: blob }]);
  const blob = new Blob(["png"]);
  expect(await commit("t", "m", prepare)).toBe("after-c0'");
  expect(prepare).toHaveBeenCalledTimes(2);
  expect(github.calls.filter((call) => call === "POST blobs")).toHaveLength(1);
  const file = { mode: "100644", type: "blob" };
  expect(github.sent).toEqual({ base_tree: "t-c0'", tree: [{ ...file, path: "p.md", content: "글" }, { ...file, path: "old.md", sha: null }, { ...file, path: "x.png", sha: "blob:png" }] });
});

test("마지막 답을 받지 못해도 올라갔으면 성공으로 본다", async () => {
  const github = fakeGitHub();
  github.lose = true;
  expect(await commit("t", "m", async () => [{ path: "p", content: "" }])).toBe("after-c0");
  github.race = 9;
  await expect(commit("t", "m", async () => [{ path: "p", content: "" }])).rejects.toThrow(ConnectionError);
});

test("뒤이은 배포가 있으면 그것을 따라가고, 실패하면 기록 주소를 알린다", async () => {
  vi.useFakeTimers();
  const run = (id: number, head_sha: string, status: string, conclusion: string | null = null) => ({ id, head_sha, status, conclusion, html_url: `/run/${id}` });
  const follow = (runs: unknown[][]) => {
    vi.stubGlobal("fetch", async (url: string) =>
      url.endsWith("/jobs") ? new Response(JSON.stringify({ jobs: [{ name: "deploy", status: url.includes("/2/") ? "in_progress" : "queued" }] })) : Response.json({ workflow_runs: runs.shift() }),
    );
    const steps: string[] = [];
    const done = followDeploy(() => "t", "me", (step) => steps.push(step), new AbortController().signal).then(() => steps, (error) => [error.message, error.url]);
    return vi.advanceTimersByTimeAsync(30_000).then(() => done);
  };
  expect(await follow([[], [run(1, "me", "queued")], [run(2, "later", "in_progress"), run(1, "me", "completed", "cancelled")], [run(2, "later", "completed", "success")]])).toEqual(["build", "site"]);
  expect(await follow([[run(1, "me", "completed", "failure")]])).toEqual(["블로그를 만들지 못했습니다.", "/run/1"]);
});

test("올린 글을 목록의 제자리에 넣는다", () => {
  const list = [post({ file: "b", date: "2025.01.01" }), post({ file: "a", date: "2024.01.01" })];
  expect(replacePost(list, "new-1", post({ file: "c", date: "2024.06.01" })).map(({ file }) => file)).toEqual(["b", "c", "a"]);
  expect(replacePost(list, "a", post({ file: "a2", date: "2026.01.01" })).map(({ file }) => file)).toEqual(["a2", "b"]);
  expect(replacePost(list, "b", null).map(({ file }) => file)).toEqual(["a"]);
});

test("다른 글로 가는 링크를 찾는다", () => {
  expect(findPostLinks("[a]({{site.url}}/posts/graph) [b]: https://x.io/posts/%ED%8A%B8%EB%A6%AC/#a ![](/assets/img/posts/tree/1.png)")).toEqual(["graph", "트리"]);
});

const PROFILE = parseProfile(SAMPLE_SOURCE);
const ABOUT_SHA = `${await configSha("about", SAMPLE_SOURCE, "old")} text`;
const ABOUT_FILES = [{ path: CONFIG_FILE, sha: "old" }, { path: ABOUT_FILE, sha: "text" }];
const ABOUT = { ...PROFILE, body: "## 소개\n\n글\n" };
const planAbout = (document: AboutDocument, files: RepoFile[] = [], ...photos: LocalPhoto[]) => {
  vi.stubGlobal("fetch", async (url: string) => new Response(url.endsWith("/old") ? SAMPLE_SOURCE : ABOUT.body));
  const [change] = toAboutChange({ id: "about", sha: ABOUT_SHA, savedAt: 1, document }, ABOUT_SHA);
  return makePlan(change, { files: [...ABOUT_FILES, ...files], posts: [], photos: makePhotos(...photos) }, "t").then((plan) => ({ change, plan }));
};

test("정보 화면은 고친 파일과 쓰는 사진만 올라간다", async () => {
  const [avatar, unused] = ["/assets/img/about/about-1.png", "/assets/img/about/about-2.png"];
  const { change, plan } = await planAbout({ ...ABOUT, avatar, name: " 새 이름 ", links: [...ABOUT.links, { name: " ", url: "" }], body: `${ABOUT.body}\n\n` }, [], photo(avatar, "1"), photo(unused, "2"));
  const [{ before, after }] = plan.texts;
  expect(after).toBe(before.replace("이름", "새 이름").replace("/assets/img/profile.png", avatar));
  expect(plan.files.map(({ path }) => path)).toEqual([CONFIG_FILE, avatar.slice(1)]);
  expect(defaultMessage(change)).toBe("docs: 정보 화면 수정");
  expect(() => assertFresh(change, plan, ABOUT_FILES)).not.toThrow();
  // 고치지 않은 파일이 바뀌었어도 다시 확인한다
  expect(() => assertFresh(change, { ...plan, current: ABOUT_SHA.replace("text", "new") }, ABOUT_FILES)).toThrow(ConflictError);
});

test("정보 화면의 사진 이름이 저장소에 이미 있으면 다른 이름으로 올린다", async () => {
  const path = "/assets/img/about/about-1.gif";
  const { plan } = await planAbout({ ...ABOUT, body: `![그림](${path})` }, [{ path: path.slice(1), sha: "다른 사진" }], photo(path, "1"));
  expect(plan.about?.body).toBe("![그림](/assets/img/about/about-2.gif)\n");
  expect(plan.files.map(({ path }) => path)).toEqual([ABOUT_FILE, "assets/img/about/about-2.gif"]);
});

test("그 사이 저장소의 정보가 바뀌었으면 알아본다", () => {
  const draft = { id: "about", sha: "old:me text", savedAt: 1, document: ABOUT };
  expect(toAboutChange(draft, "old:me new")[0].isStale).toBe(true);
  // 설정 파일이 바뀌었어도 정보에 드는 것이 그대로면 바뀐 것이 아니다
  expect(toAboutChange(draft, "new:me text")[0].isStale).toBe(false);
  expect(toAboutChange(undefined, "old:me new")).toEqual([]);
});

test("비워도 되는 항목은 공개하는 글에서만 알려 준다", () => {
  const document: PostDocument = { ...BLANK, published: true, body: "![](/a.png)\n![그림](/b.png)\n```\n![](/c.png)\n```\n" };
  expect(findBlanks(document).map(({ name }) => name)).toEqual(["대표 이미지", "태그", "사진 설명 1장"]);
  expect(findBlanks({ ...document, published: false })).toEqual([]);
  expect(findBlanks({ ...document, tags: ["tree"], image: { path: "/a.png", alt: "" }, body: "본문" })).toEqual([]);
});

test("글을 지우거나 주소를 바꾸면 번역도 따라간다", async () => {
  const contents: Record<string, string> = { old: SOURCE, en: "---\ntitle: Tree\n---\n" };
  vi.stubGlobal("fetch", async (url: string) => new Response(contents[String(url).split("/").at(-1)!]));
  const translation = FILE.replace(".md", ".en.md");
  const files = [{ path: FILE, sha: "old" }, { path: translation, sha: "en" }, { path: "_posts/cs/2024-07-22-tree-2.en.md", sha: "x" }];
  const repository = { files, posts: [post()], photos: new Map() };

  const [removal] = toChanges([post()], [], [{ id: FILE, sha: "old", savedAt: 1 }]);
  const removed = await makePlan(removal, repository, "t");
  expect(removed.files).toEqual([{ path: FILE, content: null }, { path: translation, content: null }]);
  expect(() => assertFresh(removal, removed, files)).not.toThrow();
  expect(() => assertFresh(removal, removed, [files[0], { path: translation, sha: "new" }])).toThrow(ConflictError);

  const [edit] = toChanges([post()], [draft(FILE, { ...read(), slug: "tree-3" }, "old")], []);
  const moved = await makePlan(edit, repository, "t");
  expect(moved.files.map(({ path, content }) => [path, content === null])).toEqual([
    [FILE, true], [translation, true], ["_posts/cs/2024-07-22-tree-3.md", false], ["_posts/cs/2024-07-22-tree-3.en.md", false],
  ]);
  expect(moved.files[3].content).toBe(contents.en);
  expect(() => assertFresh(edit, moved, files)).not.toThrow();

  const [same] = toChanges([post()], [draft(FILE, { ...read(), title: "새 제목" }, "old")], []);
  expect((await makePlan(same, repository, "t")).files.map(({ path }) => path)).toEqual([FILE]);
});

test("예시 글은 하나로 묶어 번역까지 함께 지운다", async () => {
  vi.stubGlobal("fetch", async () => new Response("글"));
  const other = "_posts/cs/2024-07-23-graph.md";
  const translation = FILE.replace(".md", ".en.md");
  const files = [{ path: FILE, sha: "old" }, { path: translation, sha: "en" }, { path: other, sha: "g" }];
  const posts = [post(), post({ file: other, sha: "g" }), post({ file: "_posts/mine.md", links: ["graph"] })];
  const removals = [{ id: FILE, sha: "old", savedAt: 1, isSample: true }, { id: other, sha: "g", savedAt: 2, isSample: true }, { id: "_posts/gone.md", sha: "x", savedAt: 3, isSample: true }];
  const changes = toChanges(posts, [], removals);
  expect(changes).toMatchObject([{ kind: "samples", title: "예시 글 2개", isStale: false }]);
  expect(defaultMessage(changes[0])).toBe("docs: 예시 글 2개 삭제");
  expect(removedFiles(changes[0])).toEqual([FILE, other]);
  expect(findLinking([FILE, other], posts)).toEqual([posts[2]]);

  const plan = await makePlan(changes[0], { files, posts, photos: new Map() }, "t");
  expect(plan.files).toEqual([FILE, translation, other].map((path) => ({ path, content: null })));
  expect(() => assertFresh(changes[0], plan, files)).not.toThrow();
  expect(() => assertFresh(changes[0], plan, files.map((file) => ({ ...file, sha: `${file.sha}2` })))).toThrow(ConflictError);
  expect(toChanges([{ ...posts[0], sha: "new" }], [], removals)[0].isStale).toBe(true);
});

test("예시 글은 한꺼번에 비공개로 두었다가 처음 그대로 되돌린다", async () => {
  const other = "_posts/cs/2024-07-23-graph.md";
  // 템플릿의 예시 글에는 published 가 없다
  const originals = [SOURCE.replace("published: true\n", ""), "---\ntitle: 그래프\ndescription: 정리\ncategories: [CS]\ntags: []\n---\n\n본문\n"];
  const contents: Record<string, string> = { old: originals[0], g: originals[1] };
  vi.stubGlobal("fetch", async (url: string) => new Response(contents[url.split("/").at(-1)!]));
  const files = [{ path: FILE, sha: "old" }, { path: other, sha: "g" }];
  const posts = [post(), post({ file: other, sha: "g" })];
  const items = [{ id: FILE, sha: "old", savedAt: 1, published: false }, { id: other, sha: "g", savedAt: 2, published: false }, { id: "_posts/gone.md", sha: "x", savedAt: 3, published: false }];
  const [hide] = toChanges(posts, [], [], items);
  expect(hide).toMatchObject({ kind: "visibility", title: "예시 글 2개", isStale: false });
  expect(defaultMessage(hide)).toBe("docs: 예시 글 2개 비공개로 바꾸기");
  expect(removedFiles(hide)).toEqual([]);
  // 이미 비공개인 글과, 그 뒤에 고치거나 지우기로 한 글은 뺀다
  expect(toChanges(posts.map((item) => ({ ...item, status: "private" })), [], [], items)).toEqual([]);
  expect(toChanges(posts, [draft(FILE, read(), "old")], [{ id: other, sha: "g", savedAt: 4 }], items).map(({ kind }) => kind)).toEqual(["edit", "delete"]);

  const { planned, files: next, posts: hidden } = await planAll([hide], { files, posts, photos: new Map() }, "t", { isFinal: true });
  expect(planned[0].plan.texts.map(({ after }) => read(after).published)).toEqual([false, false]);
  expect(hidden.map(({ file, status }) => [file, status])).toEqual([[FILE, "private"], [other, "private"]]);
  const content = applyContent({ posts, samples: files, starters: [] }, planned);
  expect(content.samples).toEqual(next);
  expect(hidden.map(({ file, sha }) => ({ path: file, sha }))).toEqual(next);

  planned[0].plan.texts.forEach(({ after }, index) => (contents[next[index].sha] = after));
  const [show] = toChanges(hidden, [], [], hidden.map(({ file, sha }) => ({ id: file, sha, savedAt: 1, published: true })));
  const plan = await makePlan(show, { files: next, posts: hidden, photos: new Map() }, "t");
  expect(plan.texts.map(({ after }) => after)).toEqual(originals);
});
