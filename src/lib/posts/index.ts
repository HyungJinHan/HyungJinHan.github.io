import "server-only";

import { globSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { cache } from "react";
import { site } from "@/config/site";
import { toImageUrl } from "@/lib/markdown/image";
import { expandLiquid } from "@/lib/markdown/liquid";
import { parseKst } from "./date";
import { parseFrontMatter } from "./front-matter";
import { postPath } from "./paths";
import { slugify } from "./slug";
import { readUpdatedDates } from "./updated-at";

const DIRECTORY = "_posts";
const FILE_NAME = /^(\d{4}-\d{1,2}-\d{1,2})-(.+)\.md$/;

export type Post = {
  /** 저장소 안 위치. 글 관리에서 이 파일을 고친다 */
  file: string;
  slug: string;
  url: string;
  title: string;
  description: string;
  categories: string[];
  tags: string[];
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

/** 공개한 글 전부, 최신순 */
export const getPosts = cache((): Post[] => {
  const updated = readUpdatedDates(DIRECTORY);
  const posts: Post[] = [];
  for (const path of globSync(`${DIRECTORY}/**/*.md`)) {
    const file = path.replaceAll("\\", "/");
    const name = FILE_NAME.exec(basename(file));
    if (!name) continue;
    const parsed = parseFrontMatter(readFileSync(file, "utf8"), file);
    if (!parsed?.data.published) continue;
    const { data, body } = parsed;
    const slug = name[2];
    posts.push({
      file,
      slug,
      url: postPath(slug),
      title: data.title,
      description: data.description,
      categories: data.categories,
      tags: data.tags,
      date: parseKst(data.date ?? name[1]),
      updatedAt: updated.get(file) ?? null,
      pinned: data.pin,
      listed: data.done,
      math: data.math,
      mermaid: data.mermaid,
      image: data.image && { ...data.image, path: toImageUrl(data.image.path) },
      markdown: expandLiquid(body, data["image-path"], file),
    });
  }
  return posts.sort((a, b) => b.date.getTime() - a.date.getTime() || (a.file < b.file ? 1 : -1));
});

export const getPost = (slug: string) => getPosts().find((post) => post.slug === slug);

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
