import "server-only";

import { randomBytes } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { ABOUT_FILE, PROFILE_FILE } from "@/lib/profile";
import { blobSha } from "./blob-sha";
import type { DeployRun, RepoFile } from "./github";

/**
 * 체험할 때 GitHub 대신 답한다. 글 관리(github.ts)가 묻는 것만 안다.
 * 내 컴퓨터의 파일은 읽기만 한다. 발행한 것은 메모리에 두어 개발 서버를 끄면 사라진다.
 */
type Answer = { status?: number; body?: unknown };
type TreeItem = { path: string; content?: string; sha?: string | null };

type Memory = {
  head: string;
  publishedAt: number;
  /** 올린 내용 */
  blobs: Map<string, Buffer>;
  /** 발행해서 바뀐 파일. 지운 파일은 null */
  changed: Map<string, string | null>;
  /** 아직 main 에 넣지 않은 것 */
  trees: Map<string, Map<string, string | null>>;
  commits: Map<string, { tree: string; parent: string }>;
  /** 파일이 그대로면 지문을 다시 만들지 않는다 */
  known: Map<string, { stamp: string; sha: string }>;
};

const createMemory = (): Memory => ({
  head: "0".repeat(40),
  publishedAt: 0,
  blobs: new Map(),
  changed: new Map(),
  trees: new Map(),
  commits: new Map(),
  known: new Map(),
});

// 코드를 고치면 개발 서버가 이 파일을 다시 실행한다. 그때도 발행한 것이 남게 한다
const store = globalThis as { adminDemo?: Memory };
const memory = (store.adminDemo ??= createMemory());

const FOLDERS = ["_posts", "assets"];
const BUILD_TIME = 6000;
const DEPLOY_TIME = 10_000;

const createId = () => randomBytes(20).toString("hex");

/** 맥은 한글 이름의 자음과 모음을 풀어 적기도 한다. GitHub 처럼 합쳐서 적고, 읽을 때는 원래 이름을 쓴다 */
const toRepoPath = (path: string) => path.replaceAll("\\", "/").normalize("NFC");

async function findFiles() {
  const folders = FOLDERS.map(async (folder) => {
    const entries = await readdir(folder, { recursive: true, withFileTypes: true });
    return entries.filter((entry) => entry.isFile() && !entry.name.startsWith(".")).map((entry) => join(entry.parentPath, entry.name));
  });
  return [...(await Promise.all(folders)).flat(), PROFILE_FILE, ABOUT_FILE];
}

async function shaOf(file: string) {
  const { mtimeMs, size } = await stat(file);
  const stamp = `${mtimeMs} ${size}`;
  const known = memory.known.get(file);
  if (known?.stamp === stamp) return known.sha;
  const sha = blobSha(await readFile(file));
  memory.known.set(file, { stamp, sha });
  return sha;
}

async function listAll(): Promise<RepoFile[]> {
  const files = new Map<string, string>();
  // 한꺼번에 열 수 있는 파일의 수에는 한도가 있다
  const queue = await findFiles();
  while (queue.length) {
    for (const [path, sha] of await Promise.all(queue.splice(0, 64).map(async (file) => [toRepoPath(file), await shaOf(file)] as const))) files.set(path, sha);
  }
  for (const [path, sha] of memory.changed) {
    if (sha) files.set(path, sha);
    else files.delete(path);
  }
  return [...files].map(([path, sha]) => ({ path, sha }));
}

async function readBlob(sha: string): Promise<Answer> {
  const saved = memory.blobs.get(sha);
  if (saved) return { body: saved };
  const file = [...memory.known].find(([, known]) => known.sha === sha)?.[0];
  return file ? { body: await readFile(file) } : { status: 404 };
}

function saveBlob(content: Buffer) {
  const sha = blobSha(content);
  memory.blobs.set(sha, content);
  return sha;
}

function saveTree(items: TreeItem[]) {
  const sha = createId();
  memory.trees.set(sha, new Map(items.map(({ path, content, sha }) => [path, content === undefined ? (sha ?? null) : saveBlob(Buffer.from(content))])));
  return sha;
}

function moveHead(sha: string): Answer {
  const commit = memory.commits.get(sha);
  if (!commit || commit.parent !== memory.head) return { status: 422 };
  for (const [path, blob] of memory.trees.get(commit.tree) ?? []) memory.changed.set(path, blob);
  memory.head = sha;
  memory.publishedAt = Date.now();
  return { body: {} };
}

/** 블로그를 만들어 올리는 흉내. 시간이 지나면 다음 단계로 간다 */
function deploys(): DeployRun[] {
  if (!memory.publishedAt) return [];
  const isDone = Date.now() - memory.publishedAt > DEPLOY_TIME;
  return [{ id: 1, head_sha: memory.head, status: isDone ? "completed" : "in_progress", conclusion: isDone ? "success" : null, html_url: "" }];
}

export async function answer(method: string, path: string, body?: unknown): Promise<Answer> {
  const route = `${method} ${path.split("?")[0]}`;
  const id = path.split("?")[0].split("/").at(-1)!;
  if (route.startsWith("GET /git/trees/")) return { body: { tree: await listAll() } };
  if (route.startsWith("GET /git/blobs/")) return readBlob(id);
  if (route.startsWith("GET /git/ref/")) return { body: { object: { sha: memory.head } } };
  if (route.startsWith("GET /git/commits/")) return { body: { tree: { sha: id } } };
  if (route === "POST /git/blobs") return { body: { sha: saveBlob(Buffer.from((body as { content: string }).content, "base64")) } };
  if (route === "POST /git/trees") return { body: { sha: saveTree((body as { tree: TreeItem[] }).tree) } };
  if (route === "POST /git/commits") {
    const { tree, parents } = body as { tree: string; parents: [string] };
    const sha = createId();
    memory.commits.set(sha, { tree, parent: parents[0] });
    return { body: { sha } };
  }
  if (route.startsWith("PATCH /git/refs/")) return moveHead((body as { sha: string }).sha);
  if (route.endsWith("/jobs")) {
    const isDeploying = Date.now() - memory.publishedAt > BUILD_TIME;
    return { body: { jobs: [{ name: "deploy", status: isDeploying ? "in_progress" : "queued" }] } };
  }
  if (route.startsWith("GET /actions/workflows/")) return { body: { workflow_runs: deploys() } };
  return { status: 404 };
}
