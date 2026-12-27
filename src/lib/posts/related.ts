import "server-only";

import { getPosts, getTags, type Post, type Term } from ".";
import { slugify } from "./slug";

const RELATED_LIMIT = 3;
const POPULAR_LIMIT = 10;
const USED_WITH_LIMIT = 8;

const shared = (a: string[], b: string[]) => a.filter((name) => b.includes(name)).length;

/** 같은 태그 1점, 같은 카테고리 0.5점. 점수가 같으면 최근 글이 먼저 */
export const getRelatedPosts = (post: Post) =>
  getPosts()
    .filter((other) => other.listed && other.slug !== post.slug)
    .map((other) => ({
      post: other,
      score: shared(post.tags, other.tags) + shared(post.categories, other.categories) / 2,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, RELATED_LIMIT)
    .map((item) => item.post);

export function getNeighbors(post: Post) {
  const posts = getPosts();
  const index = posts.findIndex(({ slug }) => slug === post.slug);
  return { older: posts[index + 1], newer: posts[index - 1] };
}

export const getPopularTags = (limit = POPULAR_LIMIT) =>
  getTags()
    .toSorted((a, b) => b.posts.length - a.posts.length)
    .slice(0, limit);

/** 왼쪽 칸의 태그 목록. 글이 많은 것부터 */
export const getTagCounts = () =>
  getPopularTags(Infinity)
    .filter(({ posts }) => posts.some((post) => post.listed))
    .map(({ name, posts }) => ({ name, count: posts.length }));

/** 이 카테고리 · 태그의 글에 많이 붙은 다른 태그 */
export function getTagsUsedWith({ slug, posts }: Term) {
  const tags = Map.groupBy(posts.flatMap((post) => post.tags), (name) => name);
  return [...tags]
    .filter(([name]) => slugify(name) !== slug)
    .sort(([, a], [, b]) => b.length - a.length)
    .slice(0, USED_WITH_LIMIT)
    .map(([name]) => name);
}

export function getParentCategory({ name, posts }: Term): string | undefined {
  const { categories } = posts[0];
  return categories[categories.indexOf(name) - 1];
}
