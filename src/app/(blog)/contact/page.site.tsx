import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { ContactForm } from "@/components/template/contact-form";
import { RecentContacts } from "@/components/template/posted-contacts";
import { T } from "@/components/ui/t";
import { template } from "@/config/template";
import { t } from "@/lib/i18n";
import { RECENT_COUNT, RELEASES } from "@/lib/releases";
import { pageMetadata } from "@/lib/seo/metadata";

const TITLE = "문의하기";

export const metadata = pageMetadata({ path: "/contact/", title: t(TITLE), description: t("{{name}}를 쓰다가 궁금한 것을 물어보는 곳", { name: template.name }) });

export default function ContactPage() {
  return (
    <EditorPage title={<T k={TITLE} />} icon={<Icon name="talk" size={14} />} crumbs={[{ label: <T k={TITLE} /> }]} aside={<RecentContacts />} stackAside>
      <ContactForm versions={RELEASES.slice(0, RECENT_COUNT).map(({ version }) => version)} />
    </EditorPage>
  );
}
