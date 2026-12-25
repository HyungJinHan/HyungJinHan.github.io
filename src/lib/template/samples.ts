import type { RepoFile } from "@/lib/admin/github";
import { parseFileName } from "@/lib/posts/file-name";
import { isTranslationOf, parseTranslationName } from "@/lib/posts/translation";
import known from "./samples.json";

const SHAS: Record<string, string[]> = known;
export const isOriginal = ({ path, sha }: RepoFile) => SHAS[path]?.includes(sha) ?? false;

/** 템플릿에 들어 있던 글인지. 고친 것도 해당한다 */
export const isSample = (path: string) => path.endsWith(".md") && path in SHAS && !parseTranslationName(path);

const HIDDEN = /^published:[ \t]*false[ \t]*\n/m;
/** 비공개로 바꾼 예시 글을 처음 그대로 되돌린다 */
export const showSource = (source: string) => source.replace(HIDDEN, "");

/**
 * 템플릿에 들어 있던 그대로인 예시 글. 번역을 하나라도 고쳤거나 더했으면 고친 글로 본다.
 * hidden 은 비공개로 바꾼 것 말고는 그대로인 글
 */
export const findSamples = (files: RepoFile[], hidden: ReadonlySet<string> = new Set()) =>
  files.filter((file) => isSample(file.path) && (isOriginal(file) || hidden.has(file.path)) && files.every((other) => !isTranslationOf(other.path, file.path) || isOriginal(other)));

/** 예시 글에 딸려 온 그대로인 사진. 글을 지울 때 함께 지운다 */
export const findSamplePhotos = (files: RepoFile[], post: string) =>
  files.filter((file) => file.path.startsWith(`assets/img/posts/${parseFileName(post)?.slug}/`) && isOriginal(file));
