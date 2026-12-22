import "server-only";

import { getPosts, getTags, type Post } from ".";

const RELATED_LIMIT = 3;
const POPULAR_LIMIT = 10;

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

export const getPopularTags = () =>
  getTags()
    .toSorted((a, b) => b.posts.length - a.posts.length)
    .slice(0, POPULAR_LIMIT);
