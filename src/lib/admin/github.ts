import { admin } from "@/config/admin";
import { ConnectionError } from "./auth";
import { askDemo, isDemo } from "./demo";

/** 토큰이 끝났거나 GitHub 에서 권한을 거뒀다 */
export class TokenRejectedError extends Error {}
/** GitHub 이 답은 했지만 들어주지 않았다 */
export class RequestError extends ConnectionError {
  constructor(readonly status: number) {
    super(`GitHub ${status}`);
  }
}

type Options = { /** 내 저장소가 아닌 공개 저장소를 읽을 때 */ repo?: string; accept?: string; cache?: RequestCache; method?: "POST" | "PATCH"; body?: unknown };

async function request(token: string, path: string, { repo = admin.repo, accept, cache = "no-store", method, body }: Options = {}) {
  const ask = () =>
    isDemo
      ? askDemo(path, { method, body })
      : fetch(`https://api.github.com${path.startsWith("/user/") ? "" : `/repos/${repo}`}${path}`, {
          method,
          headers: { Authorization: `Bearer ${token}`, Accept: accept ?? "application/vnd.github+json" },
          cache,
          body: body === undefined ? undefined : JSON.stringify(body),
        });
  const response = await ask().catch(() => {
    throw new ConnectionError();
  });
  if (response.status === 401) throw new TokenRejectedError();
  if (!response.ok) throw new RequestError(response.status);
  return response;
}

const read = async (token: string, path: string, repo?: string) => (await request(token, path, { repo })).json();
const post = async (token: string, path: string, body: unknown) => (await request(token, path, { method: "POST", body })).json();

export type RepoFile = { path: string; sha: string };

/** 파일 전부. 정하지 않으면 main 에 지금 있는 것 */
export const listFiles = async (token: string, tree: string = admin.branch, repo?: string): Promise<RepoFile[]> =>
  (await read(token, `/git/trees/${tree}?recursive=1`, repo)).tree.filter(({ type }: { type?: string }) => type !== "tree");

/** 파일의 내용. sha 가 같으면 내용도 같아서 받아 둔 것을 다시 쓴다 */
const readRaw = (token: string, sha: string, repo?: string) =>
  request(token, `/git/blobs/${sha}`, { repo, accept: "application/vnd.github.raw+json", cache: "force-cache" });
export const readFile = async (token: string, sha: string) => (await readRaw(token, sha)).text();
export const readBlob = async (token: string, sha: string, repo?: string) => (await readRaw(token, sha, repo)).blob();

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

export type Commit = { sha: string; /** 체험할 때 올린 것에는 없다 */ html_url?: string; commit: { message: string; committer: { date: string } }; parents: { sha: string }[] };

/** main 에서 그 파일을 마지막으로 바꾼 커밋 */
export const lastCommit = async (token: string, path: string): Promise<Commit | undefined> =>
  (await read(token, `/commits?sha=${admin.branch}&path=${encodeURIComponent(path)}&per_page=1`))[0];

export const COMMIT_LIMIT = 15;
/** main 의 최근 커밋, 최신순 */
export const listCommits = (token: string): Promise<Commit[]> => read(token, `/commits?sha=${admin.branch}&per_page=${COMMIT_LIMIT}`);

export type CommitFile = {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  /** 바뀐 뒤의 내용. 지웠으면 지우기 전의 내용 */
  sha: string | null;
  /** 그림이거나 너무 길면 없다 */
  patch?: string;
};
export type CommitDetail = Commit & { files: CommitFile[] };

/** GitHub 이 한 번에 알려 주는 파일의 수 */
export const COMMIT_FILE_LIMIT = 300;
/** 커밋 하나와 거기에서 바뀐 파일 */
export const readCommit = async (token: string, sha: string): Promise<CommitDetail> => {
  const { files = [], ...commit } = await read(token, `/commits/${encodeURIComponent(sha)}`);
  return { ...commit, files };
};

export type Installation = { app_slug: string; html_url: string; account: { login: string }; permissions: Record<string, string> };

/** 내 저장소에 설치한 글 관리 앱 */
export async function findInstallation(token: string): Promise<Installation | undefined> {
  const { installations } = (await read(token, "/user/installations?per_page=100")) as { installations: Installation[] };
  const owner = admin.repo.split("/")[0].toLowerCase();
  return installations.find(({ account }) => account.login.toLowerCase() === owner);
}
