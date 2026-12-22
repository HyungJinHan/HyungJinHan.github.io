import { PostList } from "@/components/post/post-list";
import { getPosts } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/archives/", title: "Archives" });

export default function ArchivesPage() {
  return <PostList posts={getPosts()} />;
}
