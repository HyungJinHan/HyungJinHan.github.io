"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { useBlogForm } from "@/hooks/use-blog-form";
import { useSaveFailed } from "@/hooks/use-drafts";
import { useSaveShortcuts } from "@/hooks/use-save-shortcuts";
import { findMistakes } from "@/lib/admin/blog-form";
import { BLOG_ID, blogStore, type BlogDraft } from "@/lib/admin/drafts";
import { changesPath, LIST_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import type { Account } from "../account-menu";
import { AdminShell } from "../admin-shell";
import { ChangedDot } from "../changed-dot";
import { DemoBar } from "../demo-badge";
import { LoadFailed } from "../editor/load-failed";
import { SavedNotice, savedText } from "../editor/saved-notice";
import { MobileNav } from "../mobile-nav";
import { BlogSettingsForm } from "./blog-settings-form";

type BlogScreenProps = {
  /** 저장소에 지금 있는 설정 파일의 지문 */
  sha?: string;
  draft?: BlogDraft;
  token: string;
  account: Account;
  changeCount: number;
  editPath?: string;
  postCount: number;
  onExpire: () => void;
};

/** 모든 방문자에게 적용되는 설정. 여기서는 고치기만 하고, 적용은 «변경 사항»에서 한다 */
export function BlogScreen({ sha, draft, token, account, changeCount, editPath, postCount, onExpire }: BlogScreenProps) {
  const { t } = useTranslation();
  const { document: form, update, changed, failure, retry } = useBlogForm({ sha, draft, token, onExpire });
  const hasFailed = useSaveFailed(blogStore);
  const mistakes = form ? findMistakes(form) : {};
  const count = Object.keys(mistakes).length;
  const saves = useSaveShortcuts({ id: BLOG_ID, isChanged: changed && !count, hasFailed, onRetry: () => update({}) });
  const saved = savedText(hasFailed, changed);
  const isLoading = !form && !failure;
  return (
    <AdminShell
      account={account}
      screen="blog"
      changeCount={changeCount}
      editPath={editPath}
      isLoading={isLoading}
      status={
        <>
          {form && (
            <span role="status" className={hasFailed ? "text-hash" : undefined}>
              {saved}
            </span>
          )}
          <span className="ml-auto">{t("글 {{count}}개", { count: postCount })}</span>
        </>
      }
    >
      <div className="sticky top-0 z-20 border-b bg-shell px-safe pt-[env(safe-area-inset-top)] lg:hidden">
        <div className="flex h-12 items-center">
          <a href={LIST_PATH} aria-label={t("글 목록으로")} className="flex size-12 items-center justify-center text-text-dim">
            <Icon name="back" size={20} />
          </a>
          <span className="flex-1 truncate text-center font-medium text-text-strong">{t("블로그 설정")}</span>
          {changed && !count ? (
            <a href={changesPath(BLOG_ID)} className="flex h-12 min-w-12 items-center justify-center px-2 text-[15px] text-link">
              {t("적용")}
            </a>
          ) : (
            <span aria-disabled="true" className="flex h-12 min-w-12 items-center justify-center px-2 text-[15px] text-text-dim">
              {changed && t("적용")}
            </span>
          )}
        </div>
        {count > 0 && changed && <p className="border-t px-4 py-1.5 text-center text-[13px] text-hash">{t("고칠 곳이 {{count}}군데 있습니다", { count })}</p>}
        <DemoBar />
      </div>
      <main className="flex min-h-[calc(100dvh-var(--spacing-nav))] flex-col px-safe pb-nav lg:fixed lg:inset-x-0 lg:top-title lg:bottom-status lg:left-12 lg:min-h-0 lg:p-0">
        <div className="hidden h-tabs shrink-0 bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex">
          <div className="flex items-center gap-2 border-t-2 border-r border-t-accent bg-editor px-3.5 text-[13px] text-text-strong">
            <Icon name="sliders" size={14} />
            {t("블로그 설정")}
            {changed && <ChangedDot />}
          </div>
          {changed && (
            <div className="my-1 mr-2.5 ml-auto flex items-center gap-3">
              {count > 0 && <span className="text-[13px] text-hash">{t("고칠 곳이 {{count}}군데 있습니다", { count })}</span>}
              <ApplyLink isReady={!count} />
            </div>
          )}
        </div>
        {isLoading && <div aria-hidden="true" className="progress" />}
        {!form && failure && <LoadFailed title={t("설정을 불러오지 못했습니다")} message={failure} onRetry={retry} />}
        {form && (
          <div className="min-h-0 flex-1 px-4 pt-5 pb-8 lg:overflow-y-auto lg:px-9 lg:pt-6.5">
            <div className="max-w-[720px] break-keep">
              <h1 className="mb-6 text-[28px] leading-tight font-medium text-heading max-lg:sr-only">{t("블로그 설정")}</h1>
              <BlogSettingsForm form={form} mistakes={mistakes} token={token} onExpire={onExpire} onChange={update} />
            </div>
          </div>
        )}
      </main>
      <MobileNav screen="blog" changeCount={changeCount} />
      {saves > 0 && <SavedNotice key={saves} hasFailed={hasFailed} isChanged={changed} isSetting />}
    </AdminShell>
  );
}

function ApplyLink({ isReady }: { isReady: boolean }) {
  const { t } = useTranslation();
  const label = (
    <>
      <Icon name="upload" size={14} />
      {t("적용 준비")}
    </>
  );
  const style = cn(buttonStyle(), "lg:h-7 lg:px-3.5 lg:text-[13px]");
  // 주소가 없는 링크는 누를 수 없다
  return isReady ? (
    <a href={changesPath(BLOG_ID)} className={style}>
      {label}
    </a>
  ) : (
    <a role="link" aria-disabled="true" className={cn(style, "pointer-events-none opacity-45")}>
      {label}
    </a>
  );
}
