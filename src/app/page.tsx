import { JsonLd } from "@/components/json-ld";
import { PostList } from "@/components/post/post-list";
import { getHomePages } from "@/lib/posts";
import { pageMetadata, siteJsonLd } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/", next: "/page2/" });

export default function HomePage() {
  return (
    <>
      <JsonLd data={siteJsonLd} />
      <PostList posts={getHomePages()[0]} />
    </>
  );
}
