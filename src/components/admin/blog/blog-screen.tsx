"use client";

import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { FileTab, TabBar } from "@/components/editor/tab-bar";
import { BackLink, TopBar } from "@/components/editor/top-bar";
import { Icon } from "@/components/icons";
import { useHeight } from "@/hooks/use-height";
import { useBlogForm } from "@/hooks/use-blog-form";
import { useSaveFailed } from "@/hooks/use-drafts";
import { useSaveShortcuts } from "@/hooks/use-save-shortcuts";
import { findMistakes } from "@/lib/admin/blog-form";
import { BLOG_ID, blogStore, type BlogDraft } from "@/lib/admin/drafts";
import { changesPath, LIST_PATH } from "@/lib/admin/route";
import type { Account } from "../account-menu";
import { AdminShell } from "../admin-shell";
import { ChangedDot } from "../changed-dot";
import { DemoBar } from "../demo-badge";
import { LoadFailed } from "../editor/load-failed";
import { SavedNotice, savedText } from "../editor/saved-notice";
import { MobileNav } from "../mobile-nav";
import { UploadLink } from "../upload-link";
import { BlogSettingsForm } from "./blog-settings-form";

type BlogScreenProps = {
  /** 저장소에 지금 있는 설정 파일의 지문 */
  sha?: string;
  draft?: BlogDraft;
  token: string;
  account: Account;
  changeCount: number;
  postCount: number;
  onExpire: () => void;
};

/** 모든 방문자에게 적용되는 설정. 여기서는 고치기만 하고, 적용은 «변경 사항»에서 한다 */
export function BlogScreen({ sha, draft, token, account, changeCount, postCount, onExpire }: BlogScreenProps) {
  const { t } = useTranslation();
  const { document: form, update, changed, failure, retry } = useBlogForm({ sha, draft, token, onExpire });
  const hasFailed = useSaveFailed(blogStore);
  const mistakes = form ? findMistakes(form) : {};
  const count = Object.keys(mistakes).length;
  const saves = useSaveShortcuts({ id: BLOG_ID, isChanged: changed && !count, hasFailed, onRetry: () => update({}) });
  const saved = savedText(hasFailed, changed);
  const [topBarHeight, watchTopBar] = useHeight();
  const isLoading = !form && !failure;
  return (
    <AdminShell
      account={account}
      screen="blog"
      changeCount={changeCount}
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
      <TopBar
        ref={watchTopBar}
        title={t("블로그 설정")}
        left={<BackLink href={LIST_PATH} label={t("글 목록으로")} />}
        right={
          changed && !count ? (
            <a href={changesPath(BLOG_ID)} className="flex h-12 min-w-12 items-center justify-center px-2 text-[15px] text-link">
              {t("적용")}
            </a>
          ) : (
            <span aria-disabled="true" className="flex h-12 min-w-12 items-center justify-center px-2 text-[15px] text-text-dim">
              {changed && t("적용")}
            </span>
          )
        }
      >
        {count > 0 && changed && <p className="border-t px-4 py-1.5 text-center text-[13px] text-hash">{t("고칠 곳이 {{count}}군데 있습니다", { count })}</p>}
        <DemoBar />
      </TopBar>
      <main className="flex min-h-[calc(100dvh-var(--spacing-nav))] flex-col px-safe pb-nav lg:fixed lg:inset-x-0 lg:top-title lg:bottom-status transition-[left] duration-200 lg:left-side lg:min-h-0 lg:p-0">
        <TabBar>
          <FileTab icon={<Icon name="sliders" size={14} />} title={t("블로그 설정")}>
            {changed && <ChangedDot />}
          </FileTab>
          {changed && (
            <div className="ml-auto flex items-center gap-1">
              {count > 0 && <span className="text-[13px] text-hash">{t("고칠 곳이 {{count}}군데 있습니다", { count })}</span>}
              <UploadLink id={BLOG_ID} label={t("적용 준비")} isReady={!count} />
            </div>
          )}
        </TabBar>
        {isLoading && <div aria-hidden="true" className="progress" />}
        {!form && failure && <LoadFailed title={t("설정을 불러오지 못했습니다")} message={failure} onRetry={retry} />}
        {form && (
          <div className="min-h-0 flex-1 px-4 pt-3.5 pb-8 lg:overflow-y-auto lg:px-9 lg:pt-0">
            <div style={{ "--top-bar": `${topBarHeight}px` } as CSSProperties} className="max-w-[720px] break-keep lg:pt-6.5">
              <h1 className="mb-2 text-[28px] leading-tight font-medium text-heading max-lg:sr-only">{t("블로그 설정")}</h1>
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
