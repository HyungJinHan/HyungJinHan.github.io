import { expect, test, vi } from "vitest";
import type { RepoFile } from "../admin/github";
import { isClash, join, merge } from "./merge";
import { matchLines } from "./match";
import { clashKeys, makePlan, pickKey, resolve, type ReadBlob, type Side } from "./plan";
import { markUpdate, readMark } from "./remote";
import { canRevert } from "./revert";
import { createSample } from "./sample";

const lines = (text: string) => text.split(" ").join("\n");
const mergeLines = (...texts: [string, string, string]) =>
  merge(lines(texts[0]), lines(texts[1]), lines(texts[2])).map((part) => (isClash(part) ? `${part.line}<${part.mine.join(" ")}|${part.theirs.join(" ")}>` : part.join(" ")));

test("같은 줄끼리 가장 많이 짝짓는다", () => {
  expect([...matchLines(["a", "b", "c", "d"], ["a", "x", "c", "d", "e"])]).toEqual([0, -1, 2, 3]);
  expect([...matchLines(["a", "b", "c"], [])]).toEqual([-1, -1, -1]);
  expect([...matchLines(["x", "b", "c"], ["a", "b", "c", "x"])]).toEqual([-1, 1, 2]);
});

test("한쪽만 고친 줄은 고친 쪽을 쓰고, 둘 다 고친 줄만 묻는다", () => {
  expect(mergeLines("a b c d e", "a B c d e", "a b c D e")).toEqual(["a B c D e"]);
  expect(mergeLines("a b c", "a X c", "a X c")).toEqual(["a X c"]);
  expect(mergeLines("a b c d", "a M c d", "a T c d z")).toEqual(["a", "2<M|T>", "c d z"]);
  expect(mergeLines("a b c", "a c", "a B c")).toEqual(["a", "2<|B>", "c"]);
});

test("고른 것으로 채운다", () => {
  const parts = merge("a\nb\nc\n", "a\nM\nc\n", "a\nT\nc\n");
  expect(join(parts, () => "mine")).toBe("a\nM\nc\n");
  expect(join(parts, () => "theirs")).toBe("a\nT\nc\n");
});

type Texts = Record<string, string>;
const toTree = (texts: Texts): RepoFile[] => Object.entries(texts).map(([path, text]) => ({ path, sha: text }));
const read: ReadBlob = async (_, sha) => new Blob([sha]);
const plan = (trees: Record<Side, Texts>) => makePlan({ base: toTree(trees.base), mine: toTree(trees.mine), theirs: toTree(trees.theirs) }, read);

test("글과 사진, 내 정보는 건드리지 않고 새로 필요한 그림만 더한다", async () => {
  const own = ["_posts/a.md", "blog.config.json", "about.md", "README.md", "assets/img/profile.png", "_templates/basic.md"];
  const make = (text: string) => Object.fromEntries(own.map((path) => [path, text]));
  const files = await plan({ base: make("1"), mine: { ...make("1"), "assets/img/mine.png": "내 사진" }, theirs: { ...make("2"), "_posts/b.md": "2", "assets/img/posts/b/cover.gif": "2", "assets/img/new.png": "2", "assets/img/mine.png": "2", "_templates/new.md": "2" } });
  expect(files.map(({ path }) => path)).toEqual(["_templates/new.md", "assets/img/new.png"]);
});

test("파일마다 어떻게 할지 정한다", async () => {
  const files = await plan({
    base: { same: "1", taken: "1", removed: "1", merged: "a\nb\nc", clash: "a", gone: "1", dropped: "1", already: "a\nb", binary: "1\0" },
    mine: { same: "내 것", taken: "1", removed: "1", merged: "A\nb\nc", clash: "M", gone: "내 것", already: "a\nB\nc", binary: "2\0", own: "내 것" },
    theirs: { same: "1", taken: "2", merged: "a\nb\nC", clash: "T", dropped: "2", already: "a\nB", binary: "3\0", added: "2" },
  });
  expect(files.map(({ path, kind }) => `${path} ${kind}`)).toEqual(["added take", "already merge", "binary choose", "clash merge", "dropped keep", "gone choose", "merged merge", "removed take", "taken take"]);
  const find = (name: string) => files.find(({ path }) => path === name)!;
  expect(["clash", "gone", "merged"].map((name) => clashKeys(find(name)))).toEqual([["clash#0"], ["gone#0"], []]);
  expect(await resolve(find("merged"), {}, read)).toBe("A\nb\nC");
  expect(await resolve(find("removed"), {}, read)).toBeNull();
  expect(await resolve(find("added"), {}, read)).toBe("2");
  expect(await resolve(find("dropped"), {}, read)).toBeUndefined();
  expect(await resolve(find("gone"), { [pickKey("gone")]: "mine" }, read)).toBeUndefined();
  expect(await resolve(find("gone"), { [pickKey("gone")]: "theirs" }, read)).toBeNull();
  expect(await resolve(find("binary"), { [pickKey("binary")]: "theirs" }, read)).toBeInstanceOf(Blob);
});

test("이미 옮겨 둔 것은 다시 바꾸지 않는다", async () => {
  expect(await plan({ base: { a: "1\n2" }, mine: { a: "1\n3\n내 줄" }, theirs: { a: "1\n3\n내 줄" } })).toEqual([]);
  expect(await plan({ base: { a: "1\n2\n3\n4" }, mine: { a: "1\nB\n3\n4\n5" }, theirs: { a: "1\nB\n3\n4" } })).toEqual([]);
});

test("무엇을 업데이트했는지 커밋에 적고 읽는다", () => {
  expect(readMark(markUpdate("제목", "1.0.0", "1.10.2"))).toEqual({ from: "1.0.0", to: "1.10.2" });
  expect(readMark("Template-Update 이야기")).toBeNull();
});

test("업데이트한 날부터 7일째 되는 날까지만 되돌린다", () => {
  const date = new Date(2026, 11, 24, 15).toISOString();
  expect(canRevert({ date }, new Date(2026, 11, 24, 15))).toBe(true);
  expect(canRevert({ date }, new Date(2026, 11, 31, 23, 59))).toBe(true);
  expect(canRevert({ date }, new Date(2027, 0, 1))).toBe(false);
});

test("업데이트한 뒤에 고친 것은 되돌려도 남는다", async () => {
  vi.useFakeTimers();
  const remote = createSample(undefined, "1.0.0");
  const commit = async (...change: Parameters<typeof remote.commit>) => {
    const saved = remote.commit(...change);
    await vi.runAllTimersAsync();
    return saved;
  };
  const planOf = async (base: string, theirs: string) => {
    const [a, b, mine] = await Promise.all([remote.files("mine", base), remote.files("mine", theirs), remote.files("mine")]);
    return makePlan({ base: a, theirs: b, mine }, (_, sha) => remote.read("mine", sha));
  };
  const before = await remote.files("mine");
  await commit(markUpdate("m", "1.0.0", "1.1.0"), async () => [{ path: "a.css", content: "새 파일" }, { path: "src/app/globals.css", content: "바뀜" }]);
  const applied = (await remote.applied())!;
  expect(applied).toMatchObject({ from: "1.0.0", to: "1.1.0" });
  await commit("글", async () => [{ path: "_posts/new.md", content: "글" }]);
  const files = await planOf(applied.commit, applied.parent);
  expect(files.map(({ path, kind }) => `${path} ${kind}`)).toEqual(["a.css take", "src/app/globals.css take"]);
  const read: ReadBlob = (_, sha) => remote.read("mine", sha);
  await commit("되돌리기", async () => Promise.all(files.map(async (file) => ({ path: file.path, content: (await resolve(file, {}, read)) ?? null }))));
  const after = await remote.files("mine");
  expect(after.filter(({ path }) => path !== "_posts/new.md")).toEqual(before);
  vi.useRealTimers();
});
