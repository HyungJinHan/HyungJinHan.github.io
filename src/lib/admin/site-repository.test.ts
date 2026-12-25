import { beforeEach, expect, test, vi } from "vitest";
import type { SiteFile } from "./site-repository";

const files: SiteFile[] = [
  { path: "_posts/a.md", sha: "a", text: "# 글" },
  { path: "assets/img/사진.png", sha: "b" },
];
const asked: string[] = [];

beforeEach(() => {
  asked.length = 0;
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_DEMO", "site");
  vi.stubGlobal("fetch", async (url: string) => {
    asked.push(url);
    return url === "/admin/demo.json" ? Response.json(files) : new Response(new Uint8Array([1, 2, 3]));
  });
});

test("글은 받아 둔 내용으로, 사진은 사이트의 파일로 답한다", async () => {
  const { listFiles, readBlob, readFile } = await import("./github");
  expect(await listFiles("demo")).toEqual(files.map(({ path, sha }) => ({ path, sha })));
  expect(await readFile("demo", "a")).toBe("# 글");
  expect((await readBlob("demo", "b")).size).toBe(3);
  expect(asked).toEqual(["/admin/demo.json", encodeURI("/assets/img/사진.png")]);
});

test("올려도 바깥으로 보내지 않고 이 화면에서만 바뀐다", async () => {
  const { commit, contentSha, listFiles, readFile } = await import("./github");
  await commit("demo", "체험", async () => [
    { path: "_posts/new.md", content: "새 글" },
    { path: "assets/img/new.png", content: new Blob(["그림"]) },
    { path: "_posts/a.md", content: null },
  ]);
  const paths = (await listFiles("demo")).map(({ path }) => path);
  expect(paths).toEqual(["assets/img/사진.png", "_posts/new.md", "assets/img/new.png"]);
  expect(await readFile("demo", await contentSha("새 글"))).toBe("새 글");
  expect(asked).toEqual(["/admin/demo.json"]);
});

test("받지 못하면 다음에 다시 받는다", async () => {
  const { listFiles } = await import("./github");
  const works = fetch;
  vi.stubGlobal("fetch", async () => new Response(null, { status: 500 }));
  await expect(listFiles("demo")).rejects.toThrow();
  vi.stubGlobal("fetch", works);
  expect(await listFiles("demo")).toHaveLength(2);
});
