import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { ReleasePage } from "@/components/template/release-page";
import { T } from "@/components/ui/t";
import { template } from "@/config/template";
import { t } from "@/lib/i18n";
import { RECENT_COUNT, RELEASES } from "@/lib/releases";
import { pageMetadata } from "@/lib/seo/metadata";
import { groupReleases } from "@/lib/template/versions";

const TITLE = "릴리스 노트";

export const metadata = pageMetadata({ path: "/releases/", title: t(TITLE), description: t("{{name}}가 바뀔 때마다 적는 기록", { name: template.name }) });

const groups = groupReleases(RELEASES);

export default function ReleasesPage() {
  return (
    <EditorPage title={<T k={TITLE} />} icon={<Icon name="news" size={14} />} crumbs={[{ label: <T k={TITLE} /> }]}>
      <ReleasePage groups={groups.slice(0, RECENT_COUNT)} hasOlder={groups.length > RECENT_COUNT} />
    </EditorPage>
  );
}
