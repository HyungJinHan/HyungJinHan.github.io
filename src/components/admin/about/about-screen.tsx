"use client";

import { Tabs } from "radix-ui";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { TabTrigger } from "@/components/ui/tab-trigger";
import { useSaveFailed } from "@/hooks/use-drafts";
import { useProfileDocument } from "@/hooks/use-profile-document";
import { useSaveShortcuts } from "@/hooks/use-save-shortcuts";
import { useSectionScroll } from "@/hooks/use-section-scroll";
import { PROFILE_ID, profileStore, type ProfileDraft } from "@/lib/admin/drafts";
import { changesPath } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import type { Account } from "../account-menu";
import { AdminShell } from "../admin-shell";
import { DemoBar } from "../demo-badge";
import { ChangedDot } from "../changed-dot";
import { blockFileDrop } from "../editor/file-drop";
import { LoadFailed } from "../editor/load-failed";
import { SavedNotice, savedText } from "../editor/saved-notice";
import { MobileNav } from "../mobile-nav";
import { AboutForm } from "./about-form";
import { AboutPreview } from "./about-preview";
import { SECTIONS, type SectionId } from "./sections";

type AboutScreenProps = {
  /** 저장소에 지금 있는 정보 파일의 지문 */
  sha?: string;
  draft?: ProfileDraft;
  postCount: number;
  token: string;
  account: Account;
  changeCount: number;
  editPath?: string;
  onExpire: () => void;
};

const PANE = "outline-none px-4 pt-[18px] pb-8 data-[state=inactive]:max-lg:hidden lg:thin-scroll lg:min-w-0 lg:flex-1 lg:overflow-y-auto lg:px-7";

/** PC 는 왼쪽에서 고치고 오른쪽에서 확인한다. 휴대폰은 탭으로 하나씩 본다 */
export function AboutScreen({ sha, draft, postCount, token, account, changeCount, editPath, onExpire }: AboutScreenProps) {
  const { document, update, changed, failure, retry } = useProfileDocument({ sha, draft, token, onExpire });
  const saveFailed = useSaveFailed(profileStore);
  const [tab, setTab] = useState("form");
  const { box, current, goTo, follow } = useSectionScroll<SectionId>("profile");
  const saves = useSaveShortcuts({
    id: PROFILE_ID,
    isReady: document !== undefined,
    isChanged: changed,
    hasFailed: saveFailed,
    onRetry: () => update({}),
  });
  const changeTab = (next: string) => {
    setTab(next);
    scrollTo(0, 0);
  };

  return (
    <AdminShell
      account={account}
      screen="about"
      changeCount={changeCount}
      editPath={editPath}
      isLoading={!document && !failure}
      status={
        document && (
          <span role="status" className={saveFailed ? "text-hash" : undefined}>
            {savedText(saveFailed, changed)}
          </span>
        )
      }
    >
      <Tabs.Root value={tab} onValueChange={changeTab} onDragOver={blockFileDrop} onDrop={blockFileDrop}>
        <div className="sticky top-0 z-20 bg-shell px-safe pt-[env(safe-area-inset-top)] lg:hidden">
          <div className="flex h-12 items-center border-b">
            <span className="w-14" />
            <h1 className="flex-1 text-center font-medium text-text-strong">정보</h1>
            <span className="flex w-14 justify-end">
              {changed && (
                <a href={changesPath(PROFILE_ID)} className="flex h-12 items-center px-3.5 text-[15px] text-link">
                  발행
                </a>
              )}
            </span>
          </div>
          <DemoBar />
          <Tabs.List aria-label="정보 화면" className="flex border-b">
            <MobileTab value="form" label="고치기" />
            <MobileTab value="preview" label="미리보기" />
          </Tabs.List>
        </div>
        <main className="px-safe pb-nav lg:fixed lg:inset-x-0 lg:top-title lg:bottom-status lg:left-12 lg:flex lg:p-0">
          <nav aria-label="정보 항목" className="hidden w-[200px] shrink-0 border-r bg-shell lg:block">
            <div className="flex h-9 items-center px-4 text-[13px] text-text-dim">정보 화면</div>
            {SECTIONS.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                disabled={!document}
                aria-current={current === id ? "true" : undefined}
                onClick={() => goTo(id)}
                className="block h-[30px] w-full px-4 text-left text-sm transition-colors hover:bg-hover aria-[current=true]:bg-selected aria-[current=true]:text-text-strong"
              >
                {name}
              </button>
            ))}
          </nav>
          <div className="lg:flex lg:min-w-0 lg:flex-1 lg:flex-col">
            <div className="hidden h-tabs shrink-0 bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex">
              <div className="flex items-center gap-2 border-t-2 border-r border-t-accent bg-editor px-3.5 text-[13px] text-text-strong">
                <Icon name="info" size={14} />
                정보
                {changed && <ChangedDot />}
              </div>
              {changed && (
                <a href={changesPath(PROFILE_ID)} className={cn(buttonStyle(), "my-1 mr-2.5 ml-auto lg:h-7 lg:px-3.5 lg:text-[13px]")}>
                  <Icon name="upload" size={14} />
                  발행 준비
                </a>
              )}
            </div>
            {!document && !failure && <div aria-hidden="true" className="progress" />}
            {!document && failure && (
              <div className="flex flex-1 py-16">
                <LoadFailed what="정보를" message={failure} onRetry={retry} />
              </div>
            )}
            {document && (
              <div className="lg:flex lg:min-h-0 lg:flex-1">
                <Tabs.Content ref={box} value="form" forceMount tabIndex={-1} onScroll={follow} className={cn(PANE, "lg:border-r lg:pt-5 lg:pb-10")}>
                  <AboutForm profile={document} token={token} onChange={update} onExpire={onExpire} />
                  <p className={cn("mt-3 text-xs text-text-dim lg:hidden", saveFailed && "text-hash")}>{savedText(saveFailed, changed)}</p>
                </Tabs.Content>
                <Tabs.Content value="preview" forceMount tabIndex={-1} className={cn(PANE, "lg:pt-0 lg:pb-10")}>
                  <div className="sticky top-0 z-10 -mx-7 mb-6 hidden h-10 items-center border-b bg-editor px-7 text-[13px] text-text-strong lg:flex">
                    미리보기
                  </div>
                  <AboutPreview profile={document} postCount={postCount} />
                </Tabs.Content>
              </div>
            )}
          </div>
        </main>
      </Tabs.Root>
      <MobileNav screen="about" changeCount={changeCount} />
      {saves > 0 && <SavedNotice key={saves} hasFailed={saveFailed} isChanged={changed} />}
    </AdminShell>
  );
}

const MobileTab = ({ value, label }: { value: string; label: string }) => (
  <TabTrigger value={value} className="h-11 flex-1 justify-center after:hidden">
    {label}
  </TabTrigger>
);
