import { findAboutSha } from "./about";
import { CONFIG_FILE } from "@/config/schema";
import { findSamples, isOriginal, isSample, showSource } from "@/lib/template/samples";
import { configSha } from "./config-sha";
import { contentSha, listFiles, readFile, type RepoFile } from "./github";
import { loadStarters, type Starter } from "./starters";
import { loadPosts, type DeployedPost, type ManagedPost } from "./posts";

/** 저장소에서 글 관리가 다루는 것 */
export type Content = { posts: ManagedPost[]; /** 정보 화면을 이루는 파일의 지문. 파일이 없으면 없다 */ aboutSha?: string; /** 블로그 설정의 지문 */ blogSha?: string; /** 손대지 않은 예시 글 */ samples: RepoFile[]; /** 새 글을 시작할 때 고르는 틀 */ starters: Starter[] };

/** 비공개로 바꾸기만 한 예시 글. 다시 공개하거나 지울 수 있게 찾아 둔다 */
async function findHidden(token: string, posts: ManagedPost[]) {
  const checked = posts
    .filter(({ file, sha, status }) => status === "private" && isSample(file) && !isOriginal({ path: file, sha }))
    .map(async ({ file, sha }) => (isOriginal({ path: file, sha: await contentSha(showSource(await readFile(token, sha))) }) ? [file] : []));
  return new Set((await Promise.all(checked)).flat());
}

export async function loadContent(token: string, deployed: DeployedPost[]) {
  const files = await listFiles(token);
  const file = files.find(({ path }) => path === CONFIG_FILE);
  const [posts, config, starters] = await Promise.all([loadPosts(token, files, deployed), file && readFile(token, file.sha), loadStarters(token, files)]);
  const content: Content = {
    posts,
    aboutSha: config === undefined ? undefined : await findAboutSha(files, config),
    blogSha: file && config !== undefined ? await configSha("blog", config, file.sha) : undefined,
    samples: findSamples(files, await findHidden(token, posts)),
    starters,
  };
  return { files, content };
}
