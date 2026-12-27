import { isRemovalKind, isSetting, removedFiles, savedFiles, type Change } from "./changes";
import { CONFIG_FILE } from "@/config/schema";
import { configSha, fileShaOf } from "./config-sha";
import type { Content } from "./content";
import { contentSha, type FileChange, type RepoFile } from "./github";
import { assertFresh, makePlan, type Plan, type Repository } from "./plan";
import { isStarter } from "./drafts";
import { readPost, replacePost, type ManagedPost } from "./posts";
import { readStarter, replaceStarter, type Starter } from "./starters";

/** 함께 올릴 것 하나 */
export type Planned = { change: Change; plan: Plan; /** 올린 파일의 지문 */ sha: string; /** 올린 글 */ post: ManagedPost | null };

async function apply(files: RepoFile[], changes: FileChange[]) {
  const next = new Map(files.map(({ path, sha }) => [path, sha]));
  for (const { path, content } of changes) {
    if (content === null) next.delete(path);
    else next.set(path, await contentSha(content));
  }
  return [...next].map(([path, sha]) => ({ path, sha }));
}

/** 올린 뒤의 지문 */
async function toSha({ kind }: Change, { texts }: Plan) {
  const shas = await Promise.all(texts.map(({ after }) => contentSha(after)));
  if (kind === "about" || kind === "blog") shas[0] = await configSha(kind, texts[0].after, shas[0]);
  return shas.join(" ");
}

/** 올린 뒤의 파일마다의 지문 */
const toFiles = ({ plan, sha }: Pick<Planned, "plan" | "sha">): RepoFile[] => {
  const shas = sha.split(" ");
  return plan.texts.map(({ path }, index) => ({ path, sha: shas[index] }));
};

/** 올린 뒤의 글 목록 */
export function applyPosts(posts: ManagedPost[], { change, plan, sha, post }: Planned) {
  if (change.kind === "about" || change.kind === "blog" || isStarter(change.id)) return posts;
  if (change.kind === "samples") return posts.filter(({ file }) => !removedFiles(change).includes(file));
  if (change.kind === "visibility") {
    const next = new Map(toFiles({ plan, sha }).map((file, index) => [file.path, readPost(file, plan.texts[index].after)]));
    return posts.map((post) => next.get(post.file) ?? post);
  }
  return replacePost(posts, savedFiles(change)[0]?.path ?? change.id, post);
}

/** 공개를 바꾼 예시 글도 계속 예시 글로 알아본다 */
const applySamples = (samples: RepoFile[], { change, plan, sha }: Planned) => {
  if (change.kind !== "visibility") return samples;
  const next = new Map(toFiles({ plan, sha }).map((file) => [file.path, file]));
  return samples.map((file) => next.get(file.path) ?? file);
};

/** 올린 뒤의 틀 목록 */
const applyStarters = (starters: Starter[], { change, plan, sha }: Planned) =>
  isStarter(change.id) ? replaceStarter(starters, change.id, plan.post ? readStarter({ path: plan.post.file, sha }, plan.texts[0].after) : null) : starters;

/** 올린 뒤에 글 관리가 아는 것 */
export const applyContent = (content: Content, planned: Planned[]): Partial<Content> => ({
  posts: planned.reduce(applyPosts, content.posts),
  samples: planned.reduce(applySamples, content.samples),
  starters: planned.reduce(applyStarters, content.starters),
  ...Object.fromEntries(planned.flatMap(({ change, sha }) => (change.kind === "about" ? [["aboutSha", sha]] : change.kind === "blog" ? [["blogSha", sha]] : []))),
});

/**
 * 고른 것을 한 번에 올리면 저장소가 어떻게 달라지는지 정한다. 앞의 것을 올린 저장소에 다음 것을 올린다고 보고 차례로 정해서,
 * 사진의 이름이 겹치지 않고 함께 올리는 글끼리 링크할 수 있다. 지운 글의 주소를 새 글이 쓸 수 있게 지우는 것을 먼저 본다.
 */
export async function planAll(changes: Change[], repository: Repository, token: string, { isFinal = false } = {}) {
  let { files, posts, config } = repository;
  const planned: Planned[] = [];
  for (const change of [...changes].sort((a, b) => Number(isRemovalKind(b.kind)) - Number(isRemovalKind(a.kind)))) {
    const plan = await makePlan(change, { ...repository, files, posts, config }, token);
    if (isFinal) assertFresh(change, plan, files);
    const sha = await toSha(change, plan);
    const next: Planned = { change, plan, sha, post: plan.post?.document.slug && !isStarter(change.id) ? readPost({ path: plan.post.file, sha }, plan.texts[0].after) : null };
    planned.push(next);
    files = await apply(files, plan.files);
    posts = applyPosts(posts, next);
    config = plan.texts.find(({ path }) => path === CONFIG_FILE)?.after ?? config;
  }
  // 둘이 함께 바꾼 설정 파일은 마지막 모습만 GitHub 에 남는다
  const last = files.find(({ path }) => path === CONFIG_FILE)?.sha;
  for (const item of planned) if (isSetting(item.change)) item.sha = item.sha.replace(fileShaOf(item.sha), last!);
  const changed = [...new Map(planned.flatMap(({ plan }) => plan.files).map((file) => [file.path, file])).values()];
  return { planned, files, posts, /** 올릴 파일. 같은 파일을 여럿이 바꿨으면 하나로 합친다 */ changed };
}
