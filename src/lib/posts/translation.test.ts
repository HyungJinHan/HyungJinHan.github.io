import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { localizeFolders } from "./explorer-tree";
import { parseFileName } from "./file-name";
import { findPost } from "./find";
import { originalPath, parseTranslationName } from "./translation";

vi.mock("server-only", () => ({}));
// 한 언어만 쓰는 블로그에서도 번역을 확인한다
vi.mock("../../../blog.config.json", async (original) => {
  const { default: config } = await original<{ default: typeof import("../../../blog.config.json") }>();
  return { default: { ...config, site: { ...config.site, languages: ["ko", "en", "ja"] } } };
});

const home = process.cwd();
let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "posts-"));
  mkdirSync(join(folder, "_posts"));
  process.chdir(folder);
  vi.resetModules();
});
afterEach(() => {
  process.chdir(home);
  rmSync(folder, { recursive: true });
});

const write = (name: string, head: string, body = "본문") => writeFileSync(`_posts/2026-01-01-${name}.md`, `---\n${head}\n---\n${body}`);
const ORIGINAL = "title: 트리\ndescription: 설명\ncategories: [CS]\ntags: [tree]\nmath: true\nimage-path: /assets/img/tree\nimage:\n  path: /a.png";
const TRANSLATED = "title: Tree\ndescription: About trees";

test("번역 파일은 따로 떨어진 글이 아니다", () => {
  expect(parseFileName("_posts/2026-01-01-tree.en.md")).toBeNull();
  expect(parseTranslationName("_posts/2026-01-01-tree.en.md")).toEqual({ language: "en", original: "_posts/2026-01-01-tree.md" });
  expect(parseTranslationName("_posts/2026-01-01-node.js.md")).toBeNull();
  expect(["/en/posts/a/", "/posts/a/", "/en/", "/about/"].map(originalPath)).toEqual(["/posts/a/", "/posts/a/", "/en/", "/about/"]);
});

test("옮긴 것만 바꾸고 나머지는 원본을 따른다", async () => {
  write("tree", ORIGINAL);
  write("tree.en", TRANSLATED, "![]({{page.image-path}}/1.png)");
  write("tree.ja", `${TRANSLATED}\npublished: false`);
  write("tree.ko", TRANSLATED);
  const { getPost, getPosts, getPostUrls, toTexts } = await import(".");
  expect(getPosts()).toHaveLength(1);
  const post = getPost("tree")!;
  expect(getPost("tree", "en")).toMatchObject({
    language: "en", url: "/en/posts/tree/", title: "Tree", categories: ["CS"], tags: ["tree"], math: true, date: post.date, image: post.image, markdown: "![](/assets/img/tree/1.png)",
  });
  expect(getPost("tree", "ja")).toBeUndefined();
  expect(getPostUrls(post)).toEqual({ ko: "/posts/tree/", en: "/en/posts/tree/" });
  expect(toTexts(post)).toEqual({ url: "/posts/tree/", title: "트리", description: "설명", translations: { en: { url: "/en/posts/tree/", title: "Tree", description: "About trees" } } });
});

test("원본을 지우면 남은 번역도 보이지 않는다", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  write("tree.en", TRANSLATED);
  const { getPosts, getTranslatedPosts } = await import(".");
  expect([...getPosts(), ...getTranslatedPosts()]).toEqual([]);
  expect(warn.mock.calls[0][0]).toContain("_posts/2026-01-01-tree.en.md");
});

test("목록은 고른 언어로 바꾸고, 어느 언어의 주소로 열어도 같은 글을 찾는다", () => {
  const post = { title: "트리", url: "/posts/tree/", date: "", updated: null, translations: { en: { title: "Tree", url: "/en/posts/tree/" } } };
  const folders = [{ name: "CS", count: 1, folders: [], posts: [post] }];
  expect(localizeFolders(folders, "en")[0].posts[0]).toMatchObject({ title: "Tree", url: "/en/posts/tree/" });
  expect(localizeFolders(folders, "ja")[0].posts[0].title).toBe("트리");
  for (const language of ["ko", "en"]) for (const path of ["/posts/tree/", "/en/posts/tree"]) expect(findPost(localizeFolders(folders, language), path)?.path).toEqual(["CS"]);
});
