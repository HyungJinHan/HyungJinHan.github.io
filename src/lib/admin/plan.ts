import { parseFileName } from "@/lib/posts/file-name";
import { toKstIso } from "@/lib/posts/date";
import { filePath, type Change } from "./changes";
import { toDocument, type PostDocument } from "./document";
import { contentSha, readFile, type FileChange, type RepoFile } from "./github";
import { nextNumber, photoPrefix } from "./photos/library";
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
  photos: UsedPhoto[];
  files: FileChange[];
};

type Repository = { files: RepoFile[]; posts: ManagedPost[]; photos: ReadonlyMap<string, LocalPhoto> };

const uses = ({ body, image }: PostDocument, path: string) => body.includes(path) || image?.path === path;

/** 글에서 쓰는 사진만 올린다. 주소를 정하기 전에 넣은 사진과 이름이 겹친 사진은 여기서 이름을 바꾼다 */
async function placePhotos(document: PostDocument, id: string, { files, photos }: Repository) {
  const saved = new Map(files.map(({ path, sha }) => [`/${path}`, sha]));
  const taken = new Set([...saved.keys(), ...photos.keys()]);
  const temporary = photoPrefix("", id);
  const prefix = photoPrefix(document.slug, id);
  const used: UsedPhoto[] = [];
  let next = document;
  for (const photo of photos.values()) {
    if (!uses(document, photo.path)) continue;
    const old = saved.get(photo.path);
    if (old && old === (await contentSha(photo.blob))) continue;
    let path = photo.path;
    if (old || path.startsWith(temporary)) {
      path = `${prefix}${nextNumber(prefix, taken)}${path.slice(path.lastIndexOf("."))}`;
      taken.add(path);
      next = {
        ...next,
        body: next.body.replaceAll(photo.path, path),
        image: next.image?.path === photo.path ? { ...next.image, path } : next.image,
      };
    }
    used.push({ photo, path });
  }
  return { document: next, used };
}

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
  const { id, draft, post } = change;
  const now = toKstIso(new Date()).slice(0, 19).replace("T", " ");
  const { document, used } = await placePhotos(tidy(draft.document), id, repository);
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
      ...used.map(({ photo, path }) => ({ path: path.slice(1), content: photo.blob })),
    ],
  };
}

/** 올리기 직전의 저장소에서도 그대로 올려도 되는지 확인한다 */
export function assertFresh(change: Change, { files: planned, post }: Plan, files: RepoFile[]) {
  const saved = new Map(files.map(({ path, sha }) => [path, sha]));
  const isFree = (path: string) => !saved.has(path) || path === change.post?.file;
  const isSame = !change.post || saved.get(change.post.file) === change.post.sha;
  const slug = post && post.file !== change.post?.file && parseFileName(post.file)!.slug.toLowerCase();
  const hasTwin = slug && files.some(({ path }) => path.startsWith("_posts/") && path !== change.post?.file && parseFileName(path)?.slug.toLowerCase() === slug);
  if (!isSame || hasTwin || !planned.every(({ path }) => isFree(path))) throw new ConflictError();
}
