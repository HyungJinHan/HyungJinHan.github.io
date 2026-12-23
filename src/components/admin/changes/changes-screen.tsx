"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { usePlan } from "@/hooks/use-plan";
import type { usePublish } from "@/hooks/use-publish";
import type { Change } from "@/lib/admin/changes";
import { removalStore } from "@/lib/admin/drafts";
import type { RepoFile } from "@/lib/admin/github";
import type { ManagedPost } from "@/lib/admin/posts";
import { accept, makePublic } from "@/lib/admin/settle";
import { cn } from "@/lib/utils";
import type { Account } from "../account-menu";
import { AdminShell } from "../admin-shell";
import { ConfirmDialog, type Confirm } from "../confirm-dialog";
import { AccountStatus, DemoBar } from "../demo-badge";
import { LoadFailed } from "../editor/load-failed";
import { MobileNav } from "../mobile-nav";
import { ChangeList } from "./change-list";
import { Differences } from "./diff-view";
import { LinkNotice, StaleNotice } from "./notices";
import { actionOf, PublishForm } from "./publish-form";
import { PublishSteps } from "./publish-steps";
import { toUndo } from "./undo";

type ChangesScreenProps = {
  id: string;
  changes: Change[];
  posts: ManagedPost[];
  token: string;
  account: Account;
  editPath?: string;
  publisher: ReturnType<typeof usePublish>;
  refresh: (token: string) => Promise<RepoFile[]>;
  onExpire: () => void;
};

/** 한 번에 고른 것 하나를 발행한다. 쓰다 만 다른 글이 함께 올라가지 않는다 */
export function ChangesScreen({ id, changes, posts, token, account, editPath, publisher, refresh, onExpire }: ChangesScreenProps) {
  const change = changes.find((item) => item.id === id) ?? changes[0];
  const { checked, failure, retry } = usePlan({ change, posts, token, refresh, onExpire });
  const { publishing, isSaving, publish } = publisher;
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const undo = (target: Change) => {
    const question = toUndo(target);
    if (question) setConfirm(question);
    else removalStore.remove(target.id);
  };

  const steps = <PublishSteps publishing={publishing} action={actionOf(change)} />;
  return (
    <AdminShell
      account={account}
      screen="changes"
      changeCount={changes.length}
      editPath={editPath}
      isLoading={change && !checked && !failure}
      status={
        <>
          <AccountStatus login={account.login} />
          <span className="ml-auto">글 {posts.length}개</span>
        </>
      }
    >
      <div className="sticky top-0 z-20 border-b bg-shell px-safe pt-[env(safe-area-inset-top)] lg:hidden">
        <h1 className="flex h-12 items-center justify-center font-medium text-text-strong">변경 사항</h1>
        <DemoBar />
      </div>
      <main className="px-safe pb-nav lg:fixed lg:inset-x-0 lg:top-title lg:bottom-status lg:left-12 lg:flex lg:p-0">
        <div className="lg:thin-scroll lg:w-[300px] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:bg-shell">
          <div className="hidden h-9 items-center px-3.5 text-[13px] text-text-dim lg:flex">변경 사항</div>
          {change && (
            <PublishForm
              key={`${change.id} ${change.kind}`}
              change={change}
              problems={checked?.problems}
              blanks={checked?.blanks}
              isSaving={isSaving}
              onPublish={(message) => publish(change, message)}
              onMakePublic={() => checked && change.kind !== "about" && makePublic(change, checked.texts[0].before)}
            >
              {change.isStale && <StaleNotice change={change} onAccept={() => accept(change)} onUndo={() => undo(change)} />}
              <LinkNotice change={change} posts={posts} />
            </PublishForm>
          )}
          <div className={cn("px-4 pb-[18px] lg:hidden", !change && "pt-4")}>{steps}</div>
          <ChangeList changes={changes} current={change?.id} onUndo={undo} />
        </div>
        <div className="lg:flex lg:min-w-0 lg:flex-1 lg:flex-col">
          {change && (
            <div className="hidden h-tabs shrink-0 bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex">
              <div className="flex max-w-80 items-center gap-2 border-t-2 border-r border-t-accent bg-editor px-3.5 text-[13px] text-text-strong">
                <Icon name="branch" size={14} />
                <span className="truncate">{change.title}</span>
              </div>
            </div>
          )}
          {change && !checked && !failure && <div aria-hidden="true" className="progress" />}
          <section aria-label="달라진 부분" className="thin-scroll flex min-h-0 flex-1 flex-col py-3.5 lg:overflow-y-auto">
            {!change ? (
              <p className="m-auto py-12 text-[15px] text-text-dim">바뀐 내용이 없습니다.</p>
            ) : failure ? (
              <LoadFailed what={change.kind === "about" ? "정보를" : "글을"} message={failure} onRetry={retry} />
            ) : (
              checked && (
                <>
                  <h2 className="px-4 pb-3 text-[13px] text-text-dim lg:px-5">
                    {change.kind === "new" ? "새로 올릴 내용" : "지금 블로그와 달라진 부분"}
                  </h2>
                  <Differences texts={checked.texts} />
                </>
              )
            )}
          </section>
          <section aria-label="발행 진행 상황" className="hidden h-[230px] shrink-0 overflow-y-auto border-t bg-shell px-5 py-3.5 lg:block">
            <h2 className="mb-3.5 text-[13px] font-bold text-text-strong">발행 진행 상황</h2>
            <div className="max-w-[460px]">{steps}</div>
          </section>
        </div>
      </main>
      <MobileNav screen="changes" changeCount={changes.length} />
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} />
    </AdminShell>
  );
}
