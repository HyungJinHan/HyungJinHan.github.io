import { CommitGraph } from "@/components/section/commit-graph";
import { SectionPage } from "@/components/section/section-page";
import { t } from "@/lib/i18n";
import { getPosts } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/archives/", title: t("아카이브") });

export default function ArchivesPage() {
  return (
    <SectionPage href="/archives/">
      <CommitGraph posts={getPosts()} />
    </SectionPage>
  );
}
