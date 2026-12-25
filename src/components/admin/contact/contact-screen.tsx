"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { ContactForm } from "@/components/template/contact-form";
import { AskLink, ContactList, ContactListTitle, RecentContacts } from "@/components/template/posted-contacts";
import { CONTACT_LIST_PATH, CONTACT_PATH, LIST_PATH } from "@/lib/admin/route";
import type { Account } from "../account-menu";
import { AdminShell } from "../admin-shell";
import { AccountStatus, DemoBar } from "../demo-badge";
import { MobileNav } from "../mobile-nav";

type ContactScreenProps = {
  isList: boolean;
  account: Account;
  /** 지금 열려 있는 블로그의 버전 */
  installed: string;
  changeCount: number;
  editPath?: string;
  postCount: number;
};

const PAGE = "flex flex-col gap-x-13 gap-y-7 @min-[860px]:flex-row [[hidden]]:hidden";
const ASIDE = "shrink-0 @min-[860px]:w-60";

/** 템플릿을 만든 사람에게 묻고 올라온 문의를 본다. 설명 사이트의 문의하기와 같은 것을 쓴다 */
export function ContactScreen({ isList, account, installed, changeCount, editPath, postCount }: ContactScreenProps) {
  const { t } = useTranslation();
  const title = isList ? t("문의 목록") : t("문의하기");
  return (
    <AdminShell
      account={account}
      screen="contact"
      changeCount={changeCount}
      editPath={editPath}
      status={
        <>
          <AccountStatus login={account.login} />
          <span className="ml-auto">{t("글 {{count}}개", { count: postCount })}</span>
        </>
      }
    >
      <div className="sticky top-0 z-20 border-b bg-shell px-safe pt-[env(safe-area-inset-top)] lg:hidden">
        <div className="flex h-12 items-center">
          <a href={isList ? CONTACT_PATH : LIST_PATH} aria-label={isList ? t("문의하기로") : t("글 목록으로")} className="flex size-12 items-center justify-center text-text-dim">
            <Icon name="back" size={20} />
          </a>
          <span className="flex-1 truncate text-center font-medium text-text-strong">{title}</span>
          <span className="w-12" />
        </div>
        <DemoBar />
      </div>
      <main className="flex min-h-[calc(100dvh-var(--spacing-nav))] flex-col px-safe pb-nav lg:fixed lg:inset-x-0 lg:top-title lg:bottom-status lg:left-12 lg:min-h-0 lg:p-0">
        <div className="hidden h-tabs shrink-0 bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex">
          <div className="flex items-center gap-2 border-t-2 border-r border-t-accent bg-editor px-3.5 text-[13px] text-text-strong">
            <Icon name="talk" size={14} />
            {title}
          </div>
        </div>
        <div className="@container min-h-0 flex-1 px-4 pt-5 pb-8 lg:overflow-y-auto lg:px-9 lg:pt-6.5">
          {/* 목록을 보고 돌아와도 적던 문의가 남아 있게 감추기만 한다 */}
          <div hidden={isList} className={PAGE}>
            <div className="min-w-0 flex-1">
              <ContactForm installed={installed} />
            </div>
            <aside className={ASIDE}>
              <RecentContacts listHref={CONTACT_LIST_PATH} />
            </aside>
          </div>
          {isList && (
            <div className={PAGE}>
              <div className="min-w-0 flex-1">
                <div className="max-w-[720px]">
                  <ContactListTitle />
                  <ContactList />
                </div>
              </div>
              <aside className={ASIDE}>
                <AskLink href={CONTACT_PATH} />
              </aside>
            </div>
          )}
        </div>
      </main>
      <MobileNav screen="contact" changeCount={changeCount} />
    </AdminShell>
  );
}
