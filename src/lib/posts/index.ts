import "server-only";

import { globSync, readFileSync } from "node:fs";
import { cache } from "react";
import { site } from "@/config/site";
import { defaultLanguage, t } from "@/lib/i18n";
import type { Language } from "@/lib/languages";
import { toImageUrl } from "@/lib/markdown/image";
import { expandLiquid } from "@/lib/markdown/liquid";
import { parseKst } from "./date";
import { parseFileName } from "./file-name";
import { parseFrontMatter, parseTranslation } from "./front-matter";
import { slugify } from "./slug";
import { parseTranslationName, translatedPath, type PostText, type Translated } from "./translation";
import { readUpdatedDates } from "./updated-at";

const DIRECTORY = "_posts";

export type Post = {
  /** 저장소 안 위치. 글 관리에서 이 파일을 고친다 */
  file: string;
  language: Language;
  /** 이 글을 옮긴 것. 언어마다 글 하나로 다룬다 */
  translations?: Partial<Record<Language, Post>>;
  slug: string;
  url: string;
  title: string;
  description: string;
  categories: string[];
  tags: string[];
  /** 이 글에만 따로 적은 글쓴이 */
  author?: string;
  date: Date;
  updatedAt: Date | null;
  pinned: boolean;
  listed: boolean;
  math: boolean;
  mermaid: boolean;
  image?: { path: string; alt: string };
  /** 화면에 그릴 마크다운 (사이트 주소 · 이미지 경로를 채운 뒤) */
  markdown: string;
};

export type Term = { name: string; slug: string; posts: Post[] };

type Translation = { language: Language; file: string };

/** 원본 글마다 옮긴 파일. 화면에서 고를 수 없는 언어의 것은 빼 둔다 */
function findTranslations(files: string[]) {
  const translations = new Map<string, Translation[]>();
  for (const file of files) {
    const name = parseTranslationName(file);
    if (!name) continue;
    const { language, original } = name;
    // 원본만 지웠을 때 남은 번역이 블로그를 멈추거나 따로 보이지 않게 한다
    if (!files.includes(original)) {
      console.warn(t("{{file}}: 원본 글({{original}})이 없어 보이지 않습니다. 지워도 됩니다.", { file, original }));
      continue;
    }
    if (language === defaultLanguage || !site.languages.includes(language)) continue;
    translations.set(original, [...(translations.get(original) ?? []), { language, file }]);
  }
  return translations;
}

/** 옮긴 글. 적지 않은 것은 원본과 같다 */
function readTranslation(original: Post, imagePath: string, { language, file }: Translation, updatedAt: Date | null): Post | null {
  const parsed = parseTranslation(readFileSync(file, "utf8"), file);
  if (!parsed?.data.published) return null;
  const { data, body } = parsed;
  return {
    ...original,
    file,
    language,
    url: translatedPath(language, original.url),
    title: data.title,
    description: data.description,
    updatedAt,
    math: data.math ?? original.math,
    mermaid: data.mermaid ?? original.mermaid,
    image: data.image ? { ...data.image, path: toImageUrl(data.image.path) } : original.image,
    markdown: expandLiquid(body, { imagePath: data["image-path"] ?? imagePath, name: file }),
  };
}

/** 공개한 글 전부, 최신순. 옮긴 글은 원본 안에 들어 있다 */
export const getPosts = cache((): Post[] => {
  const updated = readUpdatedDates(DIRECTORY);
  const posts: Post[] = [];
  const files = globSync(`${DIRECTORY}/**/*.md`).map((path) => path.replaceAll("\\", "/"));
  const translations = findTranslations(files);
  for (const file of files) {
    const name = parseFileName(file);
    if (!name) continue;
    const parsed = parseFrontMatter(readFileSync(file, "utf8"), file);
    if (!parsed?.data.published) continue;
    const { data, body } = parsed;
    const post: Post = {
      file,
      language: defaultLanguage,
      slug: name.slug,
      url: name.url,
      title: data.title,
      description: data.description,
      categories: data.categories,
      tags: data.tags,
      author: data.author,
      date: parseKst(data.date ?? name.date),
      updatedAt: updated.get(file) ?? null,
      pinned: data.pin,
      listed: data.done,
      math: data.math,
      mermaid: data.mermaid,
      image: data.image && { ...data.image, path: toImageUrl(data.image.path) },
      markdown: expandLiquid(body, { imagePath: data["image-path"], name: file }),
    };
    const translated = (translations.get(file) ?? []).flatMap((item) => readTranslation(post, data["image-path"], item, updated.get(item.file) ?? null) ?? []);
    posts.push(translated.length ? { ...post, translations: Object.fromEntries(translated.map((item) => [item.language, item])) } : post);
  }
  return posts.sort((a, b) => b.date.getTime() - a.date.getTime() || (a.file < b.file ? 1 : -1));
});

export function getPost(slug: string, language = defaultLanguage): Post | undefined {
  const post = getPosts().find((item) => item.slug === slug);
  return language === defaultLanguage ? post : post?.translations?.[language];
}

/** 언어마다 다른 이 글의 주소. 옮긴 글이 없으면 undefined */
export function getPostUrls({ slug }: Post): Partial<Record<Language, string>> | undefined {
  const { url, translations } = getPost(slug)!;
  return translations && { [defaultLanguage]: url, ...mapTranslations(translations, (post) => post.url) };
}

export const getTranslatedPosts = () => getPosts().flatMap(({ translations }) => Object.values(translations ?? {}));

const toText = ({ url, title, description }: Post): PostText => ({ url, title, description });
const mapTranslations = <T>(translations: Post["translations"], change: (post: Post) => T) =>
  translations && (Object.fromEntries(Object.values(translations).map((post) => [post.language, change(post)])) as Partial<Record<Language, T>>);

/** 브라우저로 보낼 글자만 고른다. 본문까지 딸려 가지 않게 한다 */
export const toTexts = (post: Post): Translated<PostText> => ({ ...toText(post), translations: mapTranslations(post.translations, toText) });
export const toTitles = ({ url, title, translations }: Post): Translated<Pick<PostText, "url" | "title">> => ({
  url,
  title,
  translations: mapTranslations(translations, ({ url, title }) => ({ url, title })),
});

export function getHomePages(): Post[][] {
  const listed = getPosts().filter((post) => post.listed);
  const posts = [...listed.filter((post) => post.pinned), ...listed.filter((post) => !post.pinned)];
  return Array.from({ length: Math.ceil(posts.length / site.postsPerPage) }, (_, index) =>
    posts.slice(index * site.postsPerPage, (index + 1) * site.postsPerPage),
  );
}

function groupBy(names: (post: Post) => string[]): Term[] {
  const terms = new Map<string, Term>();
  for (const post of getPosts()) {
    for (const name of new Set(names(post))) {
      const term = terms.get(name);
      if (term) term.posts.push(post);
      else terms.set(name, { name, slug: slugify(name), posts: [post] });
    }
  }
  return [...terms.values()].map(hideUnlisted).sort((a, b) => a.name.localeCompare(b.name, "en"));
}

/** 작성 중인 글은 목록에서 뺀다. 그런 글뿐이면 이미 있는 주소가 비지 않게 그대로 보인다 */
function hideUnlisted(term: Term): Term {
  const listed = term.posts.filter((post) => post.listed);
  return listed.length > 0 ? { ...term, posts: listed } : term;
}

export const getCategories = cache(() => groupBy((post) => post.categories));
export const getTags = cache(() => groupBy((post) => post.tags));
