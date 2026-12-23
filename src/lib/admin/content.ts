import { findAboutSha } from "./about";
import { listFiles } from "./github";
import { loadPosts, type DeployedPost, type ManagedPost } from "./posts";

/** 저장소에서 글 관리가 다루는 것 */
export type Content = { posts: ManagedPost[]; /** 정보 화면을 이루는 파일의 지문. 파일이 없으면 없다 */ aboutSha?: string };

export async function loadContent(token: string, deployed: DeployedPost[]) {
  const files = await listFiles(token);
  const content: Content = {
    posts: await loadPosts(token, files, deployed),
    aboutSha: findAboutSha(files),
  };
  return { files, content };
}
