import { slugOf } from "@/lib/posts/file-name";
import { parseFrontMatter } from "@/lib/posts/front-matter";
import { slugify } from "@/lib/posts/slug";
import { parseTranslationName } from "@/lib/posts/translation";
import { BLANK, titleOf, toDocument, type PostDocument } from "./document";
import { isStarter, STARTERS, type Draft } from "./drafts";
import { readFile, type RepoFile } from "./github";
import { readLines } from "./lines";
import type { ManagedPost } from "./posts";

/** 새 글을 시작할 때 채워 넣는 틀. 글처럼 쓰고 올리지만 블로그에는 나오지 않는다 */
export type Starter = ManagedPost & { document: PostDocument };

/** 머리말이 없거나 잘못 쓴 파일도 본문은 틀로 쓸 수 있다 */
function toStarterDocument(source: string, file: string): PostDocument {
  const slug = slugOf(file);
  try {
    if (parseFrontMatter(source, file)) return toDocument(source, slug);
  } catch {
    // 아래에서 본문만 쓴다
  }
  return { ...BLANK, title: slug, slug, body: source };
}

export function readStarter({ path: file, sha }: RepoFile, source: string): Starter {
  const document = toStarterDocument(source, file);
  const { title, categories, tags } = document;
  return { file, sha, title, categories, tags, date: "", url: "", status: "private", done: false, links: [], document };
}

const byFile = (a: Starter, b: Starter) => a.file.localeCompare(b.file);

export async function loadStarters(token: string, files: RepoFile[]) {
  const found = files.filter(({ path }) => path.startsWith(STARTERS) && path.endsWith(".md"));
  return (await Promise.all(found.map(async (file) => readStarter(file, await readFile(token, file.sha))))).sort(byFile);
}

/** 번역이면 그 원본 */
export const originalOf = (file: string) => parseTranslationName(file)?.original ?? file;

/** 올린 틀을 목록에 바로 넣거나 뺀다. 지울 때는 번역도 함께 사라진다 */
export const replaceStarter = (starters: Starter[], file: string, next: Starter | null) =>
  [...starters.filter((item) => (next ? item.file !== file && item.file !== next.file : originalOf(item.file) !== file)), ...(next ? [next] : [])].sort(byFile);

/** 이름을 파일 이름으로 쓴다. 같은 이름이 있으면 번호를 붙인다 */
export function starterPath(title: string, files: RepoFile[]) {
  const taken = new Set(files.map(({ path }) => path.toLowerCase()));
  const name = STARTERS + (slugify(title.normalize("NFC")) || "template");
  let path = `${name}.md`;
  for (let number = 2; taken.has(path.toLowerCase()); number++) path = `${name}-${number}.md`;
  return path;
}

export type StarterChoice = {
  /** 고치는 파일. 화면의 언어로 쓴 것이 있으면 그것이다 */
  id: string;
  title: string;
  /** 무엇이 들어 있는지 */
  outline: string;
  document: PostDocument;
  changed: boolean;
  /** 지울 파일. 아직 올리지 않은 틀에는 없다 */
  saved?: { id: string; sha: string };
};

/** 본문의 제목을 이어 붙인다. 제목이 없으면 첫 줄을 보인다 */
export function outlineOf(body: string) {
  const lines = readLines(body);
  const headings = lines.filter(({ kind }) => kind === "heading").map(({ text }) => text.replace(/^#+\s*/, "").trim());
  return headings.length ? headings.join(" · ") : (lines.find(({ text }) => text.trim())?.text.trim() ?? "");
}

/** 고를 수 있는 틀. 고치던 것은 고친 내용으로 보인다 */
export function toChoices(starters: Starter[], drafts: Draft[], language: string): StarterChoice[] {
  const files = new Map(starters.map((item) => [item.file, item]));
  const written = new Map(drafts.filter(({ id }) => isStarter(id)).map(({ id, document }) => [id, document]));
  const toChoice = (id: string, document: PostDocument, saved?: Starter): StarterChoice => ({
    id,
    title: titleOf(document, true),
    outline: outlineOf(document.body),
    document,
    changed: written.has(id),
    saved: saved && { id: saved.file, sha: saved.sha },
  });
  const kept = starters
    .filter(({ file }) => originalOf(file) === file || !files.has(originalOf(file)))
    .map((original) => {
      const shown = files.get(original.file.replace(/\.md$/, `.${language}.md`)) ?? original;
      return toChoice(shown.file, written.get(shown.file) ?? shown.document, original);
    });
  const created = [...written].filter(([id]) => !files.has(id)).map(([id, document]) => toChoice(id, document));
  return [...kept, ...created];
}

/** 틀에서 글로 옮길 것. 틀의 이름은 글의 제목이 아니고, 새 글은 비공개로 시작한다 */
export const startFrom = (document: PostDocument): PostDocument => ({ ...document, title: "", slug: "", pin: false, published: false, done: false });
