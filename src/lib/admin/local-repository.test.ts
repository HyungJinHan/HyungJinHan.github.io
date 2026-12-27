import { readFileSync } from "node:fs";
import { beforeEach, expect, test, vi } from "vitest";
import { ABOUT_FILE, CONFIG_FILE } from "@/config/schema";

vi.mock("server-only", () => ({}));

/** github.ts 가 묻는 그대로 답하는지 본다 */
beforeEach(() => {
  delete (globalThis as { adminDemo?: unknown }).adminDemo;
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_DEMO", "local");
  vi.stubGlobal("fetch", async (url: string, { method = "GET", body }: { method?: string; body?: string }) => {
    const { answer } = await import("./local-repository");
    const path = new URL(url, "http://localhost").searchParams.get("path")!;
    const { status = 200, body: content } = await answer(method, path, body && JSON.parse(body));
    return content instanceof Uint8Array ? new Response(new Uint8Array(content), { status }) : Response.json(content ?? null, { status });
  });
});

const find = (files: { path: string; sha: string }[], path: string) => files.find((file) => file.path === path);

test("내 컴퓨터의 글과 사진을 GitHub 처럼 보여 준다", async () => {
  const { contentSha, listFiles, readFile } = await import("./github");
  const files = await listFiles("demo");
  const config = readFileSync(CONFIG_FILE, "utf8");
  expect(find(files, CONFIG_FILE)?.sha).toBe(await contentSha(config));
  expect(await readFile("demo", find(files, CONFIG_FILE)!.sha)).toBe(config);
  expect(find(files, ABOUT_FILE)?.sha).toBe(await contentSha(readFileSync(ABOUT_FILE, "utf8")));
  expect(files.some(({ path }) => path.startsWith("assets/img/"))).toBe(true);
  expect(files.some(({ path }) => path.startsWith("assets/img/"))).toBe(true);
  expect(files.every(({ path }) => /^(_posts|_templates|assets)\//.test(path) || [CONFIG_FILE, ABOUT_FILE].includes(path))).toBe(true);
});

test("올리면 목록만 바뀌고 파일은 그대로다", async () => {
  const { commit, listDeploys, listFiles, readFile } = await import("./github");
  const before = readFileSync(CONFIG_FILE, "utf8");
  const post = "_posts/other/2026-01-01-demo.md";
  const sha = await commit("demo", "체험", async () => [
    { path: CONFIG_FILE, content: "{}" },
    { path: post, content: new Blob(["본문"]) },
  ]);
  const files = await listFiles("demo");
  expect(await readFile("demo", find(files, CONFIG_FILE)!.sha)).toBe("{}");
  expect(await readFile("demo", find(files, post)!.sha)).toBe("본문");
  expect((await listDeploys("demo"))[0]).toMatchObject({ head_sha: sha, status: "in_progress" });
  expect(readFileSync(CONFIG_FILE, "utf8")).toBe(before);

  await commit("demo", "지우기", async () => [{ path: post, content: null }]);
  expect(find(await listFiles("demo"), post)).toBeUndefined();
});
