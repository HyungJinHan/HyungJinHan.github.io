import { Archive } from "@/components/section/archive";
import { SectionPage } from "@/components/section/section-page";
import { getPosts } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/archives/", title: "Archives" });

export default function ArchivesPage() {
  return (
    <SectionPage href="/archives/">
      <Archive posts={getPosts()} />
    </SectionPage>
  );
}
