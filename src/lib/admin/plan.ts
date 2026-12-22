import { parseFileName } from "@/lib/posts/file-name";
import { toKstIso } from "@/lib/posts/date";
import { PROFILE_FILE, writeProfile, type Profile } from "@/lib/profile";
import { filePath, savedFile, type Change } from "./changes";
import { toDocument, type PostDocument } from "./document";
import { contentSha, readFile, type FileChange, type RepoFile } from "./github";
import { ABOUT_PREFIX, nextNumber, photoPrefix } from "./photos/library";
import type { LocalPhoto } from "./photos/store";
import type { ManagedPost } from "./posts";
import { tidy, writeSource } from "./source";

/** 확인하는 사이에 저장소가 바뀌었다. 바뀐 것을 보고 다시 정해야 한다 */
export class ConflictError extends Error {}

export type UsedPhoto = { photo: LocalPhoto; /** 올릴 주소 */ path: string };

export type Plan = {
  before: string;
  after: string;
  /** 올릴 글. 지울 때는 없다 */
  post?: { file: string; document: PostDocument };
  /** 올릴 정보 */
  profile?: Profile;
  photos: UsedPhoto[];
  files: FileChange[];
};

type Repository = { files: RepoFile[]; posts: ManagedPost[]; photos: ReadonlyMap<string, LocalPhoto> };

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

/** 앞뒤에 딸려 온 빈칸을 뗀다 */
const tidyProfile = ({ links: { github, linkedin, resume, email }, ...profile }: Profile): Profile => ({
  ...profile,
  name: profile.name.trim(),
  job: profile.job.trim(),
  tagline: profile.tagline.trim(),
  links: { github: github.trim(), linkedin: linkedin.trim(), resume: resume.trim(), email: email.trim() },
  contactTitle: profile.contactTitle.trim(),
  image: profile.image && { ...profile.image, alt: profile.image.alt.trim() },
  intro: { title: profile.intro.title.trim(), content: profile.intro.content.join("\n").trim().split("\n") },
  tech: { ...profile.tech, title: profile.tech.title.trim() },
  tools: { ...profile.tools, title: profile.tools.title.trim() },
});

async function planProfile(document: Profile, before: string, repository: Repository): Promise<Plan> {
  const profile = tidyProfile(document);
  const { avatar, image } = profile;
  const photos = await placePhotos({ uses: (path) => path === avatar || path === image?.path, prefix: ABOUT_PREFIX }, repository);
  const next: Profile = { ...profile, avatar: rename(avatar, photos), image: image && { ...image, path: rename(image.path, photos) } };
  const after = writeProfile(next);
  return { before, after, profile: next, photos, files: [{ path: PROFILE_FILE, content: after }, ...toFiles(photos)] };
}

const toFiles = (photos: UsedPhoto[]): FileChange[] => photos.map(({ photo, path }) => ({ path: path.slice(1), content: photo.blob }));

/** 처음으로 블로그에 나오는 글이면 지금을 게시일로 삼는다. 다 써 두고 숨겼던 글은 원래 날짜를 지킨다 */
function publishDate(original: PostDocument | null, next: PostDocument, now: string) {
  if (!original) return now;
  return next.published && !original.published && !original.done ? now : undefined;
}

/** 바뀐 것 하나를 올리면 저장소가 어떻게 달라지는지 정한다. 아직 아무것도 올리지 않는다 */
export async function makePlan(change: Change, repository: Repository, token: string): Promise<Plan> {
  if (change.kind === "delete") {
    const { file, sha } = change.post;
    return { before: await readFile(token, sha), after: "", photos: [], files: [{ path: file, content: null }] };
  }
  if (change.kind === "profile") return planProfile(change.draft.document, await readFile(token, change.sha), repository);
  const { id, draft, post } = change;
  const now = toKstIso(new Date()).slice(0, 19).replace("T", " ");
  const { document, used } = await placePostPhotos(tidy(draft.document), id, repository);
  const original = post ? await readFile(token, post.sha) : null;
  const before = original === null ? null : toDocument(original, parseFileName(post!.file)!.slug);
  const after = writeSource(original, document, publishDate(before, document, now));
  const file = filePath({ id, draft: { ...draft, document } }, repository.posts, now.slice(0, 10));
  return {
    before: original ?? "",
    after,
    post: { file, document },
    photos: used,
    files: [
      ...(post && post.file !== file ? [{ path: post.file, content: null }] : []),
      { path: file, content: after },
      ...toFiles(used),
    ],
  };
}

/** 올리기 직전의 저장소에서도 그대로 올려도 되는지 확인한다 */
export function assertFresh(change: Change, { files: planned, post }: Plan, files: RepoFile[]) {
  const saved = new Map(files.map(({ path, sha }) => [path, sha]));
  const original = savedFile(change);
  const isFree = (path: string) => !saved.has(path) || path === original?.path;
  const isSame = !original || saved.get(original.path) === original.sha;
  const slug = post && post.file !== original?.path && parseFileName(post.file)!.slug.toLowerCase();
  const hasTwin = slug && files.some(({ path }) => path.startsWith("_posts/") && path !== original?.path && parseFileName(path)?.slug.toLowerCase() === slug);
  if (!isSame || hasTwin || !planned.every(({ path }) => isFree(path))) throw new ConflictError();
}
