import { TermList } from "@/components/post/term-list";
import { getTags } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/tags/", title: "Tags" });

export default function TagsPage() {
  return <TermList base="/tags" terms={getTags()} />;
}
