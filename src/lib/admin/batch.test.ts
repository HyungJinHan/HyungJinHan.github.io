import { afterEach, expect, test, vi } from "vitest";
import { CONFIG_FILE } from "@/config/schema";
import { SAMPLE_SOURCE } from "@/config/sample";
import { parseProfile } from "@/lib/profile";
import { parseSettings, type BlogSettings } from "@/lib/blog-settings";
import { applyContent, planAll } from "./batch";
import { toForm } from "./blog-form";
import { groupMessage, toAboutChange, toBlogChange, toChanges, type Change } from "./changes";
import { configSha, fileShaOf } from "./config-sha";
import { BLANK, toDocument } from "./document";
import { contentSha } from "./github";
import { ConflictError } from "./plan";
import type { ManagedPost } from "./posts";
import { findRevertible, join, type Upload } from "./uploads";

const SOURCE = "---\ntitle: 트리\ndescription: 정리\ncategories: [CS]\ntags: [tree]\npublished: true\n---\n\n본문\n";
const FILE = "_posts/cs/2024-07-22-tree.md";
const SETTINGS: BlogSettings = {
  title: "블로그", description: "소개", shareImage: "", icon: "", languages: ["ko"], comments: null, viewCounter: false, adsenseClient: "", adBlockNotice: false, googleVerification: "", naverVerification: "",
};
const post: ManagedPost = { file: FILE, sha: "old", title: "트리", categories: ["CS"], tags: [], date: "2024.07.22", url: "/posts/tree/", status: "published", done: true, links: [] };
const files = [{ path: FILE, sha: "old" }, { path: CONFIG_FILE, sha: "set" }];
const repository = { files, posts: [post], photos: new Map() };
const written = (id: string, slug: string, body = "본문\n") => ({ id, savedAt: 1, document: { ...BLANK, title: slug, slug, description: "d", categories: ["CS"], published: true, body } });
const SET = await configSha("blog", SAMPLE_SOURCE, "set");
const blog = toBlogChange({ id: "blog", sha: SET, savedAt: 1, document: toForm({ ...SETTINGS, title: "새 이름" }) }, SET)[0];
const serve = () => vi.stubGlobal("fetch", async (url: string) => new Response(url.endsWith("/set") ? SAMPLE_SOURCE : url.endsWith("/text") ? "본문\n" : SOURCE));
afterEach(() => vi.unstubAllGlobals());

test("글과 설정을 한 번에 올린다", async () => {
  serve();
  const edit = toChanges([post], [{ id: FILE, sha: "old", savedAt: 1, document: { ...toDocument(SOURCE, "tree"), title: "나무" } }], [])[0];
  const { planned, files: after } = await planAll([edit, blog], repository, "t", { isFinal: true });
  expect(planned.flatMap(({ plan }) => plan.files.map(({ path }) => path))).toEqual([FILE, CONFIG_FILE]);
  expect(after.map(({ path }) => path)).toEqual(files.map(({ path }) => path));
  const content = applyContent({ posts: [post], blogSha: SET, aboutSha: "about", samples: [], starters: [] }, planned);
  expect(content.posts!.map(({ title }) => title)).toEqual(["나무"]);
  expect(content.blogSha).toBe(planned[1].sha);
  expect(content).not.toHaveProperty("aboutSha");
  await expect(planAll([edit, blog], { ...repository, files: [{ ...files[0], sha: "new" }, files[1]] }, "t", { isFinal: true })).rejects.toThrow(ConflictError);
});

const settingFiles = [...files, { path: "about.md", sha: "text" }];
const ABOUT = `${await configSha("about", SAMPLE_SOURCE, "set")} text`;
const about = toAboutChange({ id: "about", sha: ABOUT, savedAt: 1, document: { ...parseProfile(SAMPLE_SOURCE), name: "새 글쓴이", body: "본문\n" } }, ABOUT)[0];

test("정보와 블로그 설정을 함께 올려도 서로 덮지 않는다", async () => {
  for (const changes of [[about, blog], [blog, about]]) {
    serve();
    const { planned, changed, files: after } = await planAll(changes, { ...repository, files: settingFiles }, "t", { isFinal: true });
    expect(changed.map(({ path }) => path)).toEqual([CONFIG_FILE]);
    const text = changed[0].content as string;
    expect([parseProfile(text).name, parseSettings(text).title]).toEqual(["새 글쓴이", "새 이름"]);
    // 가운데 모습은 GitHub 에 남지 않으므로 둘 다 마지막 파일을 가리킨다
    expect(planned.map(({ sha }) => fileShaOf(sha))).toEqual([await contentSha(text), await contentSha(text)]);
    expect(after.find(({ path }) => path === CONFIG_FILE)?.sha).toBe(await contentSha(text));
  }
});

test("다른 쪽만 바뀌었으면 이어서 올리고, 내 항목이 바뀌었으면 멈춘다", async () => {
  const edited = (from: string, to: string) => {
    vi.stubGlobal("fetch", async (url: string) => new Response(url.endsWith("/text") ? "본문\n" : SAMPLE_SOURCE.replace(from, to)));
    return [files[0], { path: CONFIG_FILE, sha: "new" }, settingFiles[2]];
  };
  const plan = (change: Change, changed: typeof files) => planAll([change], { ...repository, files: changed }, "t", { isFinal: true });

  // 정보에서 이름을 바꾼 뒤에 블로그 설정을 올린다. 글 관리가 다루지 않는 항목도 남는다
  const { changed } = await plan(blog, edited('"이름"', '"먼저 바꾼 이름"'));
  expect(parseProfile(changed[0].content as string).name).toBe("먼저 바꾼 이름");
  const { changed: kept } = await plan(about, edited('"postsPerPage": 10', '"postsPerPage": 20'));
  expect(kept[0].content).toContain('"postsPerPage": 20');
  await expect(plan(blog, edited('"소개"', '"그 사이 바뀐 소개"'))).rejects.toThrow(ConflictError);
  await expect(plan(about, edited('"직업"', '"그 사이 바뀐 직업"'))).rejects.toThrow(ConflictError);
});

test("함께 지우는 글의 주소를 새 글이 이어 쓴다", async () => {
  serve();
  const changes = toChanges([post], [written("new-1", "tree")], [{ id: FILE, sha: "old", savedAt: 1 }]);
  expect(changes.map(({ kind }) => kind)).toEqual(["new", "delete"]);
  const { planned, posts } = await planAll(changes, repository, "t", { isFinal: true });
  expect(planned.map(({ change }) => change.kind)).toEqual(["delete", "new"]);
  expect(posts.map(({ title }) => title)).toEqual(["tree"]);
});

test("함께 올리는 두 글의 주소가 같으면 올리지 않는다", async () => {
  serve();
  const changes = toChanges([post], [written("new-1", "same"), written("new-2", "same")], []);
  expect((await planAll(changes, repository, "t")).posts).toHaveLength(2);
  await expect(planAll(changes, repository, "t", { isFinal: true })).rejects.toThrow(ConflictError);
});

test("주소나 카테고리를 비운 글도 견주어 볼 수 있다", async () => {
  serve();
  const blank = { ...written("new-1", ""), document: { ...BLANK, title: "쓰다 만 글" } };
  const { planned } = await planAll([...toChanges([post], [blank], []), blog], repository, "t");
  expect(planned.map(({ post }) => post)).toEqual([null, null]);
});

test("여러 개를 올리는 커밋 메시지", () => {
  const change = (kind: string, title: string) => ({ id: title, kind, title }) as Change;
  expect(groupMessage([change("blog", "블로그 설정"), change("about", "정보 화면")])).toBe("chore: 블로그 설정, 정보 화면 수정");
  expect(groupMessage([change("new", "가"), change("new", "나")])).toBe("docs: 가, 나 글 추가");
  expect(groupMessage([change("delete", "가"), change("samples", "예시 글 3개")])).toBe("docs: 가, 예시 글 3개 삭제");
  expect(groupMessage(["가", "나", "다", "라", "마"].map((title) => change("edit", title)))).toBe("docs: 가, 나, 다 외 2개 수정");
});

const upload = (id: string, step: Upload["step"], change: Partial<Upload["items"][number]> = {}, rest: Partial<Upload> = {}): Upload => ({
  id, step, startedAt: 1, items: [{ id: "blog", title: "블로그 설정", kind: "blog", isPrivate: false, isRevert: false, ...change }], ...rest,
});

test("이어서 올리면 아직 나오지 않은 앞의 것이 함께 나간다", () => {
  const before = [upload("d", "save"), upload("c", "build"), upload("b", "build", {}, { failure: { message: "실패" } }), upload("a", "done")];
  const after = join(before, "d", (item) => ({ ...item, url: "/x/" }));
  expect(after.map(({ step, joined, failure }) => [step, joined?.id, failure])).toEqual([["build", undefined, undefined], ["build", "d", undefined], ["build", "d", undefined], ["done", undefined, undefined]]);
  expect(after[0].items[0].url).toBe("/x/");
});

test("설정은 마지막에 적용한 것만 되돌린다", () => {
  const applied = { before: SETTINGS, sha: "s" };
  const about = upload("b", "build", { id: "about", kind: "about" });
  expect(findRevertible([about, upload("a", "build", { applied })])?.upload).toBe("a");
  expect(findRevertible([upload("c", "done", { applied, isRevert: true }), upload("a", "done", { applied })])).toBeUndefined();
  // 되돌리다 저장하지 못했으면 다시 되돌릴 수 있다
  expect(findRevertible([upload("c", "save", { isRevert: true }, { failure: { message: "실패" } }), upload("a", "done", { applied })])?.upload).toBe("a");
});
