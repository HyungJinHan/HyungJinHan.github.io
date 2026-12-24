import { getPosts, type Post } from "@/lib/posts";
import { postVersion } from "@/lib/posts/version";
import type { LatestPost, LatestVersion } from "@/lib/updates";

export const dynamic = "force-static";

const toLatest = (post: Post): LatestVersion => ({ url: post.url, title: post.title, version: postVersion(post) });

/** 블로그를 열어 둔 사람에게 새 글과 고친 글을 알리려고 가끔 받는 목록 */
export function GET() {
  const posts: LatestPost[] = getPosts()
    .filter((post) => post.listed)
    .map((post) => ({ ...toLatest(post), translations: Object.values(post.translations ?? {}).map(toLatest) }));
  return Response.json(posts);
}
