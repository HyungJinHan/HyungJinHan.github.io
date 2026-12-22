import { admin } from "@/config/admin";
import { ConnectionError } from "./auth";

/** 토큰이 끝났거나 GitHub 에서 권한을 거뒀다 */
export class TokenRejectedError extends Error {}

async function get<T>(token: string, path: string): Promise<T> {
  const response = await fetch(`https://api.github.com/repos/${admin.repo}${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
    cache: "no-store",
  }).catch(() => {
    throw new ConnectionError();
  });
  if (response.status === 401) throw new TokenRejectedError();
  if (!response.ok) throw new ConnectionError();
  return response.json();
}

/** main 에 지금 있는 글 파일의 위치 */
export async function listPostFiles(token: string) {
  const { tree } = await get<{ tree: { path: string }[] }>(token, `/git/trees/${admin.branch}?recursive=1`);
  return new Set(tree.filter(({ path }) => /^_posts\/.+\.md$/.test(path)).map(({ path }) => path));
}
