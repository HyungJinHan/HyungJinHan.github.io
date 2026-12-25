import { admin } from "@/config/admin";
import { contentSha, type Commit, type DeployRun, type RepoFile } from "./github";

/** 체험하는 저장소의 원본. 읽기만 한다 */
export type Source = { list: () => Promise<RepoFile[]>; read: (sha: string) => Promise<Uint8Array<ArrayBuffer> | undefined> };

/**
 * 체험할 때 GitHub 대신 답한다. 글 관리(github.ts)가 묻는 것만 안다.
 * 원본은 읽기만 한다. 올린 것은 메모리에 두어 개발 서버를 끄거나 화면을 새로 고치면 사라진다.
 */
export type Answer = { status?: number; body?: unknown };
type TreeItem = { path: string; content?: string; sha?: string | null };

export type Memory = {
  head: string;
  publishedAt: number;
  /** 올린 내용 */
  blobs: Map<string, Uint8Array<ArrayBuffer>>;
  /** 올려서 바뀐 파일. 지운 파일은 null */
  changed: Map<string, string | null>;
  /** 아직 main 에 넣지 않은 것 */
  trees: Map<string, Map<string, string | null>>;
  commits: Map<string, { tree: string; parent: string; message: string; date: string }>;
  /** 저장소에 실제로 있는 커밋. 누구나 볼 수 있는 저장소일 때만 읽힌다 */
  history?: Promise<Commit[]>;
};

export const createMemory = (): Memory => ({
  head: "0".repeat(40),
  publishedAt: 0,
  blobs: new Map(),
  changed: new Map(),
  trees: new Map(),
  commits: new Map(),
});

const BUILD_TIME = 6000;
const DEPLOY_TIME = 10_000;

const createId = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), (byte) => byte.toString(16).padStart(2, "0")).join("");
const toBytes = (text: string) => new TextEncoder().encode(text);
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));

const readHistory = async (): Promise<Commit[]> => {
  if (!admin.repo) return [];
  const response = await fetch(`https://api.github.com/repos/${admin.repo}/commits?sha=${admin.branch}&per_page=15`).catch(() => null);
  return response?.ok ? response.json() : [];
};

export function createDemoRepository(source: Source, memory: Memory = createMemory()) {
  async function listAll(): Promise<RepoFile[]> {
    const files = new Map((await source.list()).map(({ path, sha }) => [path, sha]));
    for (const [path, sha] of memory.changed) {
      if (sha) files.set(path, sha);
      else files.delete(path);
    }
    return [...files].map(([path, sha]) => ({ path, sha }));
  }

  async function readBlob(sha: string): Promise<Answer> {
    const body = memory.blobs.get(sha) ?? (await source.read(sha));
    return body ? { body } : { status: 404 };
  }

  async function saveBlob(content: Uint8Array<ArrayBuffer>) {
    const sha = await contentSha(new Blob([content]));
    memory.blobs.set(sha, content);
    return sha;
  }

  async function saveTree(items: TreeItem[]) {
    const sha = createId();
    const entries = items.map(async ({ path, content, sha }) => [path, content === undefined ? (sha ?? null) : await saveBlob(toBytes(content))] as const);
    memory.trees.set(sha, new Map(await Promise.all(entries)));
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

  /** 체험하며 올린 것을 실제 커밋 위에 얹는다 */
  async function listCommits(): Promise<Commit[]> {
    const added: Commit[] = [];
    for (let sha = memory.head, item = memory.commits.get(sha); item; sha = item.parent, item = memory.commits.get(sha)) {
      added.push({ sha, commit: { message: item.message, committer: { date: item.date } }, parents: [{ sha: item.parent }] });
    }
    return [...added, ...(await (memory.history ??= readHistory()))].slice(0, 15);
  }

  return async function answer(method: string, path: string, body?: unknown): Promise<Answer> {
    const route = `${method} ${path.split("?")[0]}`;
    const id = path.split("?")[0].split("/").at(-1)!;
    if (route.startsWith("GET /git/trees/")) return { body: { tree: await listAll() } };
    if (route.startsWith("GET /git/blobs/")) return readBlob(id);
    if (route.startsWith("GET /git/ref/")) return { body: { object: { sha: memory.head } } };
    if (route.startsWith("GET /git/commits/")) return { body: { tree: { sha: id } } };
    if (route === "POST /git/blobs") return { body: { sha: await saveBlob(fromBase64((body as { content: string }).content)) } };
    if (route === "POST /git/trees") return { body: { sha: await saveTree((body as { tree: TreeItem[] }).tree) } };
    if (route === "POST /git/commits") {
      const { tree, parents, message } = body as { tree: string; parents: [string]; message: string };
      const sha = createId();
      memory.commits.set(sha, { tree, parent: parents[0], message, date: new Date().toISOString() });
      return { body: { sha } };
    }
    if (route.startsWith("PATCH /git/refs/")) return moveHead((body as { sha: string }).sha);
    if (route.endsWith("/jobs")) {
      const isDeploying = Date.now() - memory.publishedAt > BUILD_TIME;
      return { body: { jobs: [{ name: "deploy", status: isDeploying ? "in_progress" : "queued" }] } };
    }
    if (route === "GET /commits" && !path.includes("path=")) return { body: await listCommits() };
    if (route.startsWith("GET /actions/workflows/")) return { body: { workflow_runs: deploys() } };
    return { status: 404 };
  }
}
