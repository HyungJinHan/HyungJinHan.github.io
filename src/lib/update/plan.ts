import type { FileChange, RepoFile } from "../admin/github";
import { ABOUT_FILE, CONFIG_FILE } from "../../config/schema";
import { isClash, join, merge, type Part, type Pick } from "./merge";

/** 파일의 상태. 없으면 undefined */
type Shas = { base?: string; mine?: string; theirs?: string };
export type UpdateFile = { path: string } & Shas &
  (
    | { /** 내가 고치지 않아 새 버전을 그대로 쓴다 */ kind: "take" }
    | { /** 나도 고쳐서 줄마다 합친다 */ kind: "merge"; parts: Part[] }
    | { /** 줄로 합칠 수 없어 통째로 고른다 */ kind: "choose" }
    | { /** 내가 지운 파일은 다시 만들지 않는다 */ kind: "keep" }
  );

export type Side = "base" | "mine" | "theirs";
export type ReadBlob = (side: Side, sha: string) => Promise<Blob>;

const OWN = [CONFIG_FILE, ABOUT_FILE, "README.md"];
/** 글과 글에 쓰는 사진. 새 버전의 안내 글을 넣지 않으므로 그 사진도 넣지 않는다 */
const POSTS = ["_posts/", "assets/img/posts/"];
/** 처음 한 번만 더한다. 그 뒤로는 고치거나 지운 그대로 둔다 */
const ONCE = ["assets/", "_templates/"];
/** 주인이 쓴 것은 건드리지 않는다. 화면에 새로 필요해진 그림과 새로 생긴 틀만 더한다 */
const isOwn = (path: string, { base, mine }: Shas) =>
  POSTS.some((folder) => path.startsWith(folder)) || OWN.includes(path) || (ONCE.some((folder) => path.startsWith(folder)) && (base !== undefined || mine !== undefined));

export const isWorkflow = ({ path, kind }: UpdateFile) => kind !== "keep" && path.startsWith(".github/workflows/");

/** 글자로 된 파일이 아니면 null */
export async function toText(blob: Blob) {
  try {
    const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(await blob.arrayBuffer());
    return text.includes("\0") ? null : text;
  } catch {
    return null;
  }
}

const AT_ONCE = 8;
/** 한꺼번에 너무 많이 물으면 GitHub 이 막는다 */
export async function mapFew<T, R>(items: T[], run: (item: T) => Promise<R>) {
  const results: R[] = [];
  for (let start = 0; start < items.length; start += AT_ONCE) results.push(...(await Promise.all(items.slice(start, start + AT_ONCE).map(run))));
  return results;
}

async function compare(path: string, shas: Shas, read: ReadBlob): Promise<UpdateFile | null> {
  const { base, mine, theirs } = shas;
  if (base === theirs || mine === theirs || isOwn(path, shas)) return null;
  const file = { path, ...shas };
  if (mine === base) return { ...file, kind: "take" };
  if (!mine) return { ...file, kind: "keep" };
  if (!theirs) return { ...file, kind: "choose" };
  const texts = await Promise.all([base ? read("base", base).then(toText) : "", read("mine", mine).then(toText), read("theirs", theirs).then(toText)]);
  const [was, my, their] = texts;
  if (was === null || my === null || their === null) return { ...file, kind: "choose" };
  const parts = merge(was, my, their);
  // 새 버전에서 바뀐 것을 이미 넣어 두었다
  if (!parts.some(isClash) && join(parts, () => "mine") === my) return null;
  return { ...file, kind: "merge", parts };
}

/** base 에서 theirs 로 바뀐 것을 mine 에 옮기려면 무엇을 바꿔야 하는지 */
export async function makePlan(trees: Record<Side, RepoFile[]>, read: ReadBlob): Promise<UpdateFile[]> {
  const files = new Map<string, Shas>();
  for (const side of ["base", "theirs", "mine"] as const) {
    for (const { path, sha } of trees[side]) {
      if (side === "mine" && !files.has(path)) continue;
      files.set(path, { ...files.get(path), [side]: sha });
    }
  }
  const found = await mapFew([...files], ([path, shas]) => compare(path, shas, read));
  return found.filter((file) => file !== null).sort((a, b) => a.path.localeCompare(b.path));
}

export type Picks = Record<string, Pick>;
export const pickKey = (path: string, index = 0) => `${path}#${index}`;

/** 골라야 할 곳의 이름표 */
export function clashKeys(file: UpdateFile) {
  if (file.kind === "choose") return [pickKey(file.path)];
  return file.kind === "merge" ? file.parts.flatMap((part, index) => (isClash(part) ? [pickKey(file.path, index)] : [])) : [];
}

/** 올릴 내용. 바꿀 것이 없으면 undefined, 지우면 null */
export async function resolve(file: UpdateFile, picks: Picks, read: ReadBlob): Promise<FileChange["content"] | undefined> {
  const { path, theirs } = file;
  if (file.kind === "keep") return undefined;
  if (file.kind === "merge") return join(file.parts, (index) => picks[pickKey(path, index)]);
  if (file.kind === "choose" && picks[pickKey(path)] === "mine") return undefined;
  if (!theirs) return null;
  const blob = await read("theirs", theirs);
  return (await toText(blob)) ?? blob;
}
