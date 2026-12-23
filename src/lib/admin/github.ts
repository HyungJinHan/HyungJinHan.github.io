import { admin } from "@/config/admin";
import { ConnectionError } from "./auth";
import { demoUrl, isDemo } from "./demo";

/** 토큰이 끝났거나 GitHub 에서 권한을 거뒀다 */
export class TokenRejectedError extends Error {}
/** GitHub 이 답은 했지만 들어주지 않았다 */
export class RequestError extends ConnectionError {
  constructor(readonly status: number) {
    super(`GitHub ${status}`);
  }
}

type Options = { accept?: string; cache?: RequestCache; method?: "POST" | "PATCH"; body?: unknown };

async function request(token: string, path: string, { accept, cache = "no-store", method, body }: Options = {}) {
  const url = isDemo ? demoUrl(path) : `https://api.github.com/repos/${admin.repo}${path}`;
  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token}`, Accept: accept ?? "application/vnd.github+json" },
    cache,
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ConnectionError();
  });
  if (response.status === 401) throw new TokenRejectedError();
  if (!response.ok) throw new RequestError(response.status);
  return response;
}

const read = async (token: string, path: string) => (await request(token, path)).json();
const post = async (token: string, path: string, body: unknown) => (await request(token, path, { method: "POST", body })).json();

export type RepoFile = { path: string; sha: string };

/** 파일 전부. 정하지 않으면 main 에 지금 있는 것 */
export const listFiles = async (token: string, tree: string = admin.branch): Promise<RepoFile[]> =>
  (await read(token, `/git/trees/${tree}?recursive=1`)).tree;

/** 파일의 내용. sha 가 같으면 내용도 같아서 받아 둔 것을 다시 쓴다 */
export async function readFile(token: string, sha: string) {
  const response = await request(token, `/git/blobs/${sha}`, { accept: "application/vnd.github.raw+json", cache: "force-cache" });
  return response.text();
}

/** GitHub 이 파일 내용으로 만드는 지문과 같은 값 */
export async function contentSha(content: string | Blob) {
  const blob = new Blob([content]);
  const hash = await crypto.subtle.digest("SHA-1", await new Blob([`blob ${blob.size}\0`, blob]).arrayBuffer());
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** content 가 null 이면 지운다 */
export type FileChange = { path: string; content: string | Blob | null };

async function toBase64(blob: Blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let text = "";
  for (let start = 0; start < bytes.length; start += 0x8000) text += String.fromCharCode(...bytes.subarray(start, start + 0x8000));
  return btoa(text);
}

const HEAD = `heads/${admin.branch}`;
const readHead = async (token: string): Promise<string> => (await read(token, `/git/ref/${HEAD}`)).object.sha;
const ATTEMPTS = 4;

/**
 * 여러 파일을 커밋 하나로 main 에 올린다. 한꺼번에 바뀌거나 하나도 바뀌지 않는다.
 * 그 사이 다른 커밋이 먼저 올라갔으면 새로 바뀐 저장소를 보고 다시 정한다. 남의 커밋을 덮지 않는다.
 */
export async function commit(token: string, message: string, prepare: (files: RepoFile[]) => Promise<FileChange[]>) {
  const uploaded = new Map<Blob, string>();
  const upload = async (blob: Blob) => {
    const sha = uploaded.get(blob) ?? (await post(token, "/git/blobs", { content: await toBase64(blob), encoding: "base64" })).sha;
    uploaded.set(blob, sha);
    return sha;
  };
  for (let attempt = 1; ; attempt++) {
    const head = await readHead(token);
    const base: string = (await read(token, `/git/commits/${head}`)).tree.sha;
    const tree = [];
    for (const { path, content } of await prepare(await listFiles(token, base))) {
      const file = { path, mode: "100644", type: "blob" };
      tree.push(typeof content === "string" ? { ...file, content } : { ...file, sha: content && (await upload(content)) });
    }
    const { sha: next } = await post(token, "/git/trees", { base_tree: base, tree });
    const { sha } = await post(token, "/git/commits", { message, tree: next, parents: [head] });
    try {
      await request(token, `/git/refs/${HEAD}`, { method: "PATCH", body: { sha, force: false } });
      return sha as string;
    } catch (error) {
      if (!(error instanceof ConnectionError)) throw error;
      const isLate = error instanceof RequestError && (error.status === 409 || error.status === 422);
      // 답을 받지 못했어도 올라갔을 수 있다
      if (!isLate && (await readHead(token)) === sha) return sha as string;
      if (!isLate || attempt === ATTEMPTS) throw error;
    }
  }
}

export type DeployRun = { id: number; head_sha: string; status: string; conclusion: string | null; html_url: string };

/** 블로그를 새로 만들어 올리는 작업, 최신순 */
export const listDeploys = async (token: string): Promise<DeployRun[]> =>
  (await read(token, `/actions/workflows/${admin.deployWorkflow}/runs?branch=${admin.branch}&per_page=10`)).workflow_runs;

export const listJobs = async (token: string, run: number): Promise<{ name: string; status: string }[]> =>
  (await read(token, `/actions/runs/${run}/jobs`)).jobs;
