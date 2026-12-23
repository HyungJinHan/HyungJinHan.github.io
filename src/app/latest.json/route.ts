import { getPosts } from "@/lib/posts";
import { postVersion } from "@/lib/posts/version";
import type { LatestPost } from "@/lib/updates";

export const dynamic = "force-static";

/** 블로그를 열어 둔 사람에게 새 글과 고친 글을 알리려고 가끔 받는 목록 */
export function GET() {
  const posts = getPosts()
    .filter((post) => post.listed)
    .map((post): LatestPost => ({ url: post.url, title: post.title, version: postVersion(post) }));
  return Response.json(posts);
}
