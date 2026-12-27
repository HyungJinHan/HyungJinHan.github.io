import { CONFIG_FILE } from "@/config/schema";
import { parseSettings } from "@/lib/blog-settings";
import { t } from "@/lib/i18n";
import { toAboutFiles } from "./about";
import { describeSettings } from "./blog-form";
import { fileShaOf, isSameContent } from "./config-sha";
import { titleOf } from "./document";
import { isNew, isStarter, ABOUT_ID, BLOG_ID, SAMPLES_ID, VISIBILITY_ID, type Draft, type AboutDraft, type BlogDraft, type Removal, type Visibility } from "./drafts";
import type { RepoFile } from "./github";
import type { TextChange } from "./plan";
import type { ManagedPost } from "./posts";

type Base = { id: string; title: string; /** 고치기 시작한 뒤에 GitHub 의 내용이 바뀌었다 */ isStale: boolean };

/** 아직 GitHub 에 올리지 않은 것 하나 */
export type Change = Base &
  (
    | { kind: "new"; draft: Draft; post?: undefined }
    | { kind: "edit"; draft: Draft; post: ManagedPost }
    | { kind: "delete"; removal: Removal; post: ManagedPost }
    | { kind: "samples"; removals: Removal[]; /** 지울 예시 글 */ posts: ManagedPost[]; post?: undefined }
    | { kind: "visibility"; published: boolean; items: Visibility[]; /** 공개나 비공개로 바꿀 예시 글 */ posts: ManagedPost[]; post?: undefined }
    | { kind: "about"; draft: AboutDraft; /** 저장소에 지금 있는 파일의 지문 */ sha: string; post?: undefined }
    | { kind: "blog"; draft: BlogDraft; sha: string; post?: undefined }
  );
export type SamplesChange = Extract<Change, { kind: "samples" }>;
export type VisibilityChange = Extract<Change, { kind: "visibility" }>;
/** 글이 아니라 블로그를 바꾸는 것. 업로드하지 않고 «적용»한다 */
export type SettingChange = Extract<Change, { kind: "about" | "blog" }>;
export type PostChange = Exclude<Change, SettingChange>;
export const isSettingKind = (kind: Change["kind"]) => kind === "about" || kind === "blog";
export const isSetting = (change: Change): change is SettingChange => isSettingKind(change.kind);
/** 올리면 글이 없어지는 것 */
export const isRemovalKind = (kind: Change["kind"]) => kind === "delete" || kind === "samples";

/** 바뀌기 전의 파일. 새 글에는 없다 */
export function savedFiles(change: Change): RepoFile[] {
  if (change.kind === "about") return toAboutFiles(change.sha);
  if (change.kind === "blog") return [{ path: CONFIG_FILE, sha: fileShaOf(change.sha) }];
  if (change.kind === "samples" || change.kind === "visibility") return change.posts.map(({ file, sha }) => ({ path: file, sha }));
  return change.post ? [{ path: change.post.file, sha: change.post.sha }] : [];
}

/** 저장소에서 사라진 글을 고치고 있었다면 새 글로 올린다. 지우려던 글이 이미 없으면 할 일도 없다 */
export function toChanges(posts: ManagedPost[], drafts: Draft[], removals: Removal[], visibilities: Visibility[] = []): PostChange[] {
  const files = new Map(posts.map((post) => [post.file, post]));
  const removed = new Set(removals.map(({ id }) => id));
  const written = drafts
    .filter(({ id }) => !(removed.has(id) && files.has(id)))
    .map((draft): PostChange => {
      const { id, document, sha } = draft;
      const post = files.get(id);
      const title = titleOf(document, isStarter(id));
      return post ? { kind: "edit", id, title, draft, post, isStale: sha !== post.sha } : { kind: "new", id, title, draft, isStale: false };
    });
  const deleted = removals.filter(({ isSample }) => !isSample).flatMap((removal): PostChange[] => {
    const post = files.get(removal.id);
    return post ? [{ kind: "delete", id: removal.id, title: post.title, removal, post, isStale: removal.sha !== post.sha }] : [];
  });
  // 그 뒤에 고치거나 지우기로 한 글은 그쪽을 따른다
  const taken = new Set([...removed, ...drafts.map(({ id }) => id)]);
  const switched = visibilities.filter(({ id, published }) => files.has(id) && !taken.has(id) && (files.get(id)!.status === "published") !== published);
  return [...written, ...deleted, ...toSamplesChange(removals.filter(({ id, isSample }) => isSample && files.has(id)), files), ...toVisibilityChange(switched, files)];
}

/** 예시 글은 하나씩 올리지 않도록 한데 묶는다 */
function toSamplesChange(removals: Removal[], files: Map<string, ManagedPost>): PostChange[] {
  if (!removals.length) return [];
  const posts = removals.map(({ id }) => files.get(id)!);
  const isStale = removals.some(({ id, sha }) => files.get(id)!.sha !== sha);
  return [{ kind: "samples", id: SAMPLES_ID, title: t("예시 글 {{count}}개", { count: posts.length }), removals, posts, isStale }];
}

function toVisibilityChange(items: Visibility[], files: Map<string, ManagedPost>): PostChange[] {
  if (!items.length) return [];
  const posts = items.map(({ id }) => files.get(id)!);
  const isStale = items.some(({ sha }, index) => posts[index].sha !== sha);
  return [{ kind: "visibility", id: VISIBILITY_ID, title: t("예시 글 {{count}}개", { count: posts.length }), published: items[0].published, items, posts, isStale }];
}

/** 올리면 없어지는 글 */
export const removedFiles = (change: Change) => (change.kind === "delete" || change.kind === "samples" ? savedFiles(change).map(({ path }) => path) : []);

/** 정보 화면을 고친 것 */
export const toAboutChange = (draft: AboutDraft | undefined, sha: string | undefined): Change[] =>
  draft && sha ? [{ kind: "about", id: ABOUT_ID, title: t("정보 화면"), draft, sha, isStale: !isSameContent(draft.sha, sha) }] : [];

/** 블로그 설정을 고친 것 */
export const toBlogChange = (draft: BlogDraft | undefined, sha: string | undefined): Change[] =>
  draft && sha ? [{ kind: "blog", id: BLOG_ID, title: t("블로그 설정"), draft, sha, isStale: !isSameContent(draft.sha, sha) }] : [];

/** 올려도 블로그에는 나오지 않는 글 */
export const isPrivate = (change: Change) => !isStarter(change.id) && (change.kind === "new" || change.kind === "edit") && !change.draft.document.published;

/** 무엇을 했는지 커밋 목록만 봐도 알게 적는다. 설정은 내용을 견주어 본 뒤에야 무엇을 켰는지 안다 */
export function defaultMessage(change: Change, texts?: TextChange[]) {
  const { kind, title } = change;
  if (isStarter(change.id)) return kind === "new" ? t("docs: {{title}} 틀 추가", { title }) : isRemovalKind(kind) ? t("docs: {{title}} 틀 삭제", { title }) : t("docs: {{title}} 틀 수정", { title });
  if (kind === "new") return t("docs: {{title}} 글 추가", { title });
  if (kind === "edit") return t("docs: {{title}} 글 수정", { title });
  if (kind === "delete") return t("docs: {{title}} 글 삭제", { title });
  if (kind === "samples") return t("docs: {{title}} 삭제", { title });
  if (kind === "visibility") return change.published ? t("docs: {{title}} 공개로 바꾸기", { title }) : t("docs: {{title}} 비공개로 바꾸기", { title });
  if (kind === "about") return t("docs: 정보 화면 수정");
  return texts ? describeSettings(parseSettings(texts[0].before), parseSettings(texts[0].after)) : t("feat: 블로그 설정 바꾸기");
}

/** 여러 개를 한 번에 올릴 때의 커밋 메시지 */
const NAME_LIMIT = 3;
export function groupMessage(changes: Change[]) {
  const titles = changes.map(({ title }) => title);
  const names = titles.slice(0, NAME_LIMIT).join(", ");
  const list = titles.length > NAME_LIMIT ? t("{{names}} 외 {{count}}개", { names, count: titles.length - NAME_LIMIT }) : names;
  if (changes.some(({ kind }) => kind === "blog")) return t("chore: {{names}} 수정", { names: list });
  if (changes.every(({ kind }) => kind === "new")) return changes.some(({ id }) => isStarter(id)) ? t("docs: {{names}} 추가", { names: list }) : t("docs: {{names}} 글 추가", { names: list });
  if (changes.every(({ kind }) => isRemovalKind(kind))) return t("docs: {{names}} 삭제", { names: list });
  return t("docs: {{names}} 수정", { names: list });
}

/** 새 글이 들어갈 폴더. 같은 카테고리의 글이 있는 곳이 있으면 거기에 둔다 */
function folderFor(categories: string[], posts: ManagedPost[]) {
  const name = categories.join("/");
  const neighbor = posts.find((post) => post.categories.join("/") === name);
  if (neighbor) return neighbor.file.slice(0, neighbor.file.lastIndexOf("/"));
  const folders = categories.map((category) => category.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")).filter(Boolean);
  return ["_posts", ...(folders.length ? folders : ["other"])].join("/");
}

/** 글 파일의 자리. 이미 있는 글은 주소를 바꿨을 때만 이름이 바뀐다 */
export function filePath({ id, draft }: { id: string; draft: Draft }, posts: ManagedPost[], today: string) {
  const { slug, categories } = draft.document;
  if (isNew(id)) return `${folderFor(categories, posts)}/${today}-${slug}.md`;
  const [, start] = /^(.*\/\d{4}-\d{1,2}-\d{1,2}-)/.exec(id)!;
  return `${start}${slug}.md`;
}
