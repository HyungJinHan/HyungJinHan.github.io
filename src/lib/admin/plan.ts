import { parseFileName, slugOf } from "@/lib/posts/file-name";
import { toKstIso } from "@/lib/posts/date";
import { findSamplePhotos, showSource } from "@/lib/template/samples";
import { isTranslationOf } from "@/lib/posts/translation";
import { ABOUT_FILE, CONFIG_FILE } from "@/config/schema";
import { writeSettings } from "@/lib/blog-settings";
import { writeProfile } from "@/lib/profile";
import { findAboutSha, type AboutDocument } from "./about";
import { toSettings, type BlogForm } from "./blog-form";
import { filePath, isSetting, savedFiles, type Change, type VisibilityChange } from "./changes";
import { configSha, isSameContent } from "./config-sha";
import { toDocument, type PostDocument } from "./document";
import { contentSha, readFile, type FileChange, type RepoFile } from "./github";
import { ABOUT_PREFIX, ICON_PREFIX, nextNumber, photoPrefix, SHARE_PREFIX } from "./photos/library";
import type { LocalPhoto } from "./photos/store";
import type { ManagedPost } from "./posts";
import { isStarter } from "./drafts";
import { tidy, writeSource } from "./source";
import { starterPath } from "./starters";

/** 확인하는 사이에 저장소가 바뀌었다. 바뀐 것을 보고 다시 정해야 한다 */
export class ConflictError extends Error {}

type UsedPhoto = { photo: LocalPhoto; /** 올릴 주소 */ path: string };

/** 파일 하나가 어떻게 바뀌는지 */
export type TextChange = { path: string; before: string; after: string };

export type Plan = {
  texts: TextChange[];
  /** 올릴 글. 지울 때는 없다 */
  post?: { file: string; document: PostDocument };
  /** 한꺼번에 공개로 바꿀 예시 글 */
  shown?: { file: string; title: string; document: PostDocument }[];
  /** 올릴 정보 화면 */
  about?: AboutDocument;
  /** 적용할 블로그 설정 */
  blog?: BlogForm;
  photos: UsedPhoto[];
  files: FileChange[];
  /** 저장소에 지금 있는 정보나 블로그 설정의 지문 */
  current?: string;
  /** 글과 함께 지우거나 옮기는 번역과 예시 사진 */
  related?: RepoFile[];
};

export type Repository = { files: RepoFile[]; posts: ManagedPost[]; photos: ReadonlyMap<string, LocalPhoto>; /** 함께 올리는 앞의 것이 바꾼 설정 파일. 아직 GitHub 에는 없다 */ config?: string };

type Placing = { uses: (path: string) => boolean; prefix: string; /** 주소를 정하기 전에 넣은 사진 */ isTemporary?: (path: string) => boolean };

/** 쓰는 사진만 올린다. 자리를 아직 정하지 않은 사진과 이름이 겹친 사진은 여기서 이름을 바꾼다 */
async function placePhotos({ uses, prefix, isTemporary = () => false }: Placing, { files, photos }: Repository) {
  const saved = new Map(files.map(({ path, sha }) => [`/${path}`, sha]));
  const taken = new Set([...saved.keys(), ...photos.keys()]);
  const used: UsedPhoto[] = [];
  for (const photo of photos.values()) {
    if (!uses(photo.path)) continue;
    const old = saved.get(photo.path);
    if (old && old === (await contentSha(photo.blob))) continue;
    let path = photo.path;
    if (old || isTemporary(path)) {
      path = `${prefix}${nextNumber(prefix, taken)}${path.slice(path.lastIndexOf("."))}`;
      taken.add(path);
    }
    used.push({ photo, path });
  }
  return used;
}

/** 이름이 바뀐 사진을 쓰던 곳도 바꾼다 */
const rename = (text: string, used: UsedPhoto[]) => used.reduce((next, { photo, path }) => next.replaceAll(photo.path, path), text);

async function placePostPhotos(document: PostDocument, id: string, repository: Repository) {
  const { body, image, slug } = document;
  const temporary = photoPrefix("", id);
  const used = await placePhotos(
    {
      uses: (path) => body.includes(path) || image?.path === path,
      prefix: photoPrefix(slug, id),
      isTemporary: (path) => path.startsWith(temporary),
    },
    repository,
  );
  return { document: { ...document, body: rename(body, used), image: image && { ...image, path: rename(image.path, used) } }, used };
}

/** 앞뒤에 딸려 온 빈칸과, 더하고 채우지 않은 링크를 뗀다 */
const tidyAbout = (about: AboutDocument): AboutDocument => ({
  ...about,
  name: about.name.trim(),
  job: about.job.trim(),
  tagline: about.tagline.trim(),
  links: about.links.map(({ name, url }) => ({ name: name.trim(), url: url.trim() })).filter(({ name, url }) => name || url),
  email: about.email.trim(),
  contactTitle: about.contactTitle.trim(),
  body: `${about.body.replace(/^\n+/, "").trimEnd()}\n`,
});

/** 정보와 블로그 설정이 나눠 쓰는 파일. 고치기 시작했을 때가 아니라 지금 있는 것에 내 항목만 바꿔 넣는다 */
async function readConfig({ files, config }: Repository, token: string) {
  const file = files.find(({ path }) => path === CONFIG_FILE);
  if (!file) throw new ConflictError();
  return { sha: file.sha, source: config ?? (await readFile(token, file.sha)) };
}

async function planAbout({ draft }: Extract<Change, { kind: "about" }>, repository: Repository, token: string): Promise<Plan> {
  const { avatar, body, ...profile } = tidyAbout(draft.document);
  const photos = await placePhotos({ uses: (path) => path === avatar || body.includes(path), prefix: ABOUT_PREFIX }, repository);
  const about = { ...profile, avatar: rename(avatar, photos), body: rename(body, photos) };
  const { body: text, ...rest } = about;
  const { source } = await readConfig(repository, token);
  const current = await findAboutSha(repository.files, source);
  const file = repository.files.find(({ path }) => path === ABOUT_FILE);
  if (!file) throw new ConflictError();
  const texts = [
    { path: CONFIG_FILE, before: source, after: writeProfile(source, rest) },
    { path: ABOUT_FILE, before: await readFile(token, file.sha), after: text },
  ];
  const changed = texts.filter(({ before, after }) => before !== after);
  return { texts, about, current, photos, files: [...changed.map(({ path, after }) => ({ path, content: after })), ...toFiles(photos)] };
}

async function planBlog({ draft }: Extract<Change, { kind: "blog" }>, repository: Repository, token: string): Promise<Plan> {
  const { sha, source: before } = await readConfig(repository, token);
  const { shareImage, icon, ...settings } = toSettings(draft.document);
  const [share, icons] = await Promise.all([
    placePhotos({ uses: (path) => path === shareImage, prefix: SHARE_PREFIX }, repository),
    placePhotos({ uses: (path) => path === icon, prefix: ICON_PREFIX }, repository),
  ]);
  const after = writeSettings(before, { ...settings, shareImage: rename(shareImage, share), icon: rename(icon, icons) });
  const photos = [...share, ...icons];
  return { texts: [{ path: CONFIG_FILE, before, after }], blog: draft.document, current: await configSha("blog", before, sha), photos, files: [{ path: CONFIG_FILE, content: after }, ...toFiles(photos)] };
}

/** 비공개는 머리말에 한 줄을 더하고, 공개는 그 줄을 빼서 처음 그대로 되돌린다 */
async function planVisibility({ published, posts }: VisibilityChange, token: string): Promise<Plan> {
  const texts = await Promise.all(
    posts.map(async ({ file, sha }) => {
      const before = await readFile(token, sha);
      return { path: file, before, after: published ? showSource(before) : writeSource(before, { ...toDocument(before, slugOf(file)), published }) };
    }),
  );
  const shown = published ? texts.map(({ path, after }, index) => ({ file: path, title: posts[index].title, document: toDocument(after, slugOf(path)) })) : undefined;
  return { texts, shown, photos: [], files: texts.map(({ path, after }) => ({ path, content: after })) };
}

const toFiles = (photos: UsedPhoto[]): FileChange[] => photos.map(({ photo, path }) => ({ path: path.slice(1), content: photo.blob }));

/** 처음으로 블로그에 나오는 글이면 지금을 게시일로 삼는다. 다 써 두고 숨겼던 글은 원래 날짜를 지킨다 */
function publishDate(original: PostDocument | null, next: PostDocument, now: string) {
  if (!original) return now;
  return next.published && !original.published && !original.done ? now : undefined;
}

/** 바뀐 것 하나를 올리면 저장소가 어떻게 달라지는지 정한다. 아직 아무것도 올리지 않는다 */
export async function makePlan(change: Change, repository: Repository, token: string): Promise<Plan> {
  if (change.kind === "delete" || change.kind === "samples") {
    const originals = savedFiles(change);
    const translationsOf = (file: string) => repository.files.filter(({ path }) => isTranslationOf(path, file));
    const samplePhotos = originals.flatMap(({ path }) => findSamplePhotos(repository.files, path));
    const removed = originals.flatMap((file) => [file, ...translationsOf(file.path)]);
    return {
      texts: await Promise.all(removed.map(async ({ path, sha }) => ({ path, before: await readFile(token, sha), after: "" }))),
      photos: [],
      files: [...removed, ...samplePhotos].map(({ path }) => ({ path, content: null })),
      related: [...removed, ...samplePhotos],
    };
  }
  if (change.kind === "visibility") return planVisibility(change, token);
  if (change.kind === "about") return planAbout(change, repository, token);
  if (change.kind === "blog") return planBlog(change, repository, token);
  const { id, draft, post } = change;
  const now = toKstIso(new Date()).slice(0, 19).replace("T", " ");
  const written = tidy(draft.document);
  const starter = isStarter(id) ? (post?.file ?? starterPath(written.title, repository.files)) : undefined;
  const { document, used } = await placePostPhotos(starter ? { ...written, slug: slugOf(starter) } : written, id, repository);
  const original = post ? await readFile(token, post.sha) : null;
  const before = original === null ? null : toDocument(original, slugOf(post!.file));
  const after = writeSource(original, document, starter ? undefined : publishDate(before, document, now));
  const file = starter ?? filePath({ id, draft: { ...draft, document } }, repository.posts, now.slice(0, 10));
  // 주소를 바꾸면 번역도 같은 이름을 따라간다
  const translations = post && post.file !== file ? repository.files.filter(({ path }) => isTranslationOf(path, post.file)) : [];
  const moved = translations.map(async ({ path, sha }) => ({ path: path.replace(post!.file.slice(0, -3), () => file.slice(0, -3)), content: await readFile(token, sha) }));
  return {
    texts: [{ path: file, before: original ?? "", after }],
    post: { file, document },
    photos: used,
    files: [
      ...(post && post.file !== file ? [{ path: post.file, content: null }] : []),
      ...translations.map(({ path }) => ({ path, content: null })),
      { path: file, content: after },
      ...(await Promise.all(moved)),
      ...toFiles(used),
    ],
    related: translations,
  };
}

/** 올리기 직전의 저장소에서도 그대로 올려도 되는지 확인한다 */
export function assertFresh(change: Change, { files: planned, post, current, related = [] }: Plan, files: RepoFile[]) {
  const saved = new Map(files.map(({ path, sha }) => [path, sha]));
  const originals = [...savedFiles(change), ...related];
  const isOriginal = (path: string) => originals.some((file) => file.path === path);
  const isFree = (path: string) => !saved.has(path) || isOriginal(path);
  const isSame = isSetting(change) ? isSameContent(change.sha, current) : originals.every(({ path, sha }) => saved.get(path) === sha);
  const slug = post && !isStarter(post.file) && !isOriginal(post.file) && parseFileName(post.file)!.slug.toLowerCase();
  const hasTwin = slug && files.some(({ path }) => path.startsWith("_posts/") && !isOriginal(path) && parseFileName(path)?.slug.toLowerCase() === slug);
  if (!isSame || hasTwin || !planned.every(({ path }) => isFree(path))) throw new ConflictError();
}
