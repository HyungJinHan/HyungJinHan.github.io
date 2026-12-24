import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { AskLink, ContactList, ContactListTitle } from "@/components/template/posted-contacts";
import { T } from "@/components/ui/t";
import { template } from "@/config/template";
import { t } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo/metadata";

const TITLE = "문의 목록";

export const metadata = pageMetadata({ path: "/contact/list/", title: t(TITLE), description: t("{{name}}에 올라온 문의와 답", { name: template.name }) });

export default function ContactListPage() {
  return (
    <EditorPage
      title={<T k={TITLE} />}
      icon={<Icon name="talk" size={14} />}
      crumbs={[{ label: <T k="문의하기" />, href: "/contact/" }, { label: <T k={TITLE} /> }]}
      stackAside
      aside={<AskLink />}
    >
      <div className="max-w-[720px]">
        <ContactListTitle />
        <ContactList />
      </div>
    </EditorPage>
  );
}
