import type { Post } from "@/lib/posts";
import { getRelatedPosts } from "@/lib/posts/related";
import { PanelTabs } from "./panel-tabs";
import { RelatedList } from "./related-list";

/** 글 끝의 아래 패널: 관련된 글 · 댓글 */
export function PostPanel({ post }: { post: Post }) {
  const related = getRelatedPosts(post);
  return <PanelTabs relatedCount={related.length} related={<RelatedList posts={related} />} />;
}
