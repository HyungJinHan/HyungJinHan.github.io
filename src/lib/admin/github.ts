import { admin } from "@/config/admin";
import { ConnectionError } from "./auth";

/** 토큰이 끝났거나 GitHub 에서 권한을 거뒀다 */
export class TokenRejectedError extends Error {}

async function request(token: string, path: string, options: { accept?: string; cache: RequestCache }) {
  const response = await fetch(`https://api.github.com/repos/${admin.repo}${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: options.accept ?? "application/vnd.github+json" },
    cache: options.cache,
  }).catch(() => {
    throw new ConnectionError();
  });
  if (response.status === 401) throw new TokenRejectedError();
  if (!response.ok) throw new ConnectionError();
  return response;
}

export type RepoFile = { path: string; sha: string };

/** main 에 지금 있는 파일 전부 */
export async function listFiles(token: string): Promise<RepoFile[]> {
  const response = await request(token, `/git/trees/${admin.branch}?recursive=1`, { cache: "no-store" });
  return (await response.json()).tree;
}

/** 파일의 내용. sha 가 같으면 내용도 같아서 받아 둔 것을 다시 쓴다 */
export async function readFile(token: string, sha: string) {
  const response = await request(token, `/git/blobs/${sha}`, { accept: "application/vnd.github.raw+json", cache: "force-cache" });
  return response.text();
}
