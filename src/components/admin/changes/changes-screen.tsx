"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useCommits } from "@/hooks/use-commits";
import { usePicks } from "@/hooks/use-drafts";
import { usePlan } from "@/hooks/use-plan";
import type { usePublish } from "@/hooks/use-publish";
import type { useTemplateUpdate } from "@/hooks/use-template-update";
import { isSetting, type Change } from "@/lib/admin/changes";
import { isPicked } from "@/lib/admin/picks";
import { findRevertible } from "@/lib/admin/uploads";
import { restore } from "@/lib/admin/discard";
import type { RepoFile } from "@/lib/admin/github";
import type { ManagedPost } from "@/lib/admin/posts";
import { parseSettings } from "@/lib/blog-settings";
import { accept, makePublic } from "@/lib/admin/settle";
import { cn } from "@/lib/utils";
import type { Account } from "../account-menu";
import { AdminShell } from "../admin-shell";
import { ConfirmDialog, type Confirm } from "../confirm-dialog";
import { AccountStatus, DemoBar } from "../demo-badge";
import { LoadFailed } from "../editor/load-failed";
import { MobileNav } from "../mobile-nav";
import { TemplateSection } from "../update/template-section";
import { ChangeList } from "./change-list";
import { CommitHistory } from "./commit-history";
import { Differences } from "./diff-view";
import { LinkNotice, StaleNotice } from "./notices";
import { actionOf, PublishForm } from "./publish-form";
import { ProgressPanel } from "./progress-panel";
import { PublishSteps } from "./publish-steps";
import { SettingTable } from "./setting-table";
import { toUndo } from "./undo";
import { statusOf } from "./upload-row";

type ChangesScreenProps = {
  id: string;
  changes: Change[];
  posts: ManagedPost[];
  token: string;
  account: Account;
  editPath?: string;
  publisher: ReturnType<typeof usePublish>;
  updater: ReturnType<typeof useTemplateUpdate>;
  installed: string;
  refresh: (token: string) => Promise<RepoFile[]>;
  onExpire: () => void;
};

/** 담은 것을 한꺼번에 올린다. 담은 것이 없으면 보고 있는 것 하나만 올린다. 쓰다 만 다른 글이 함께 올라가지 않는다 */
export function ChangesScreen({ id, changes, posts, token, account, editPath, publisher, updater, installed, refresh, onExpire }: ChangesScreenProps) {
  const { t } = useTranslation();
  const { uploads, isSaving, publish, revert } = publisher;
  const picks = usePicks();
  const picked = changes.filter((item) => isPicked(item, picks));
  const change = changes.find((item) => item.id === id) ?? picked[0] ?? changes[0];
  const targets = picked.length || !change ? picked : [change];
  const { checked, results, failure, retry } = usePlan({ change, targets, posts, token, refresh, onExpire });
  // 올리거나 업데이트해서 커밋이 늘면 다시 읽는다
  const commits = useCommits(token, `${uploads.filter(({ step }) => step !== "save").length} ${updater.isRunning}`);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const undo = (target: Change) => {
    const question = toUndo(target);
    if (question) setConfirm(question);
    else restore(target);
  };

  // 설정을 또 고치고 있으면 그것부터 올리거나 버려야 한다
  const revertible = isSaving || changes.some(({ kind }) => kind === "blog") ? undefined : findRevertible(uploads);
  const askRevert = () =>
    setConfirm({
      title: t("적용하기 전으로 되돌릴까요?"),
      description: t("블로그 설정만 되돌립니다. 그 뒤에 올린 글과 고친 내용은 그대로 둡니다."),
      action: t("되돌리기"),
      run: () => void revert(revertible!.item.applied!),
    });
  const steps = <PublishSteps uploads={uploads} action={actionOf(targets, picked.length > 0)} onRevert={revertible && { upload: revertible.upload, run: askRevert }} />;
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
          <span className="ml-auto">{t("글 {{count}}개", { count: posts.length })}</span>
        </>
      }
    >
      <div className="sticky top-0 z-20 border-b bg-shell px-safe pt-[env(safe-area-inset-top)] lg:hidden">
        <h1 className="flex h-12 items-center justify-center font-medium text-text-strong">{t("변경 사항")}</h1>
        <DemoBar />
      </div>
      <main className="px-safe pb-nav lg:fixed lg:inset-x-0 lg:top-title lg:bottom-status lg:left-12 lg:flex lg:p-0">
        <div className="lg:w-[300px] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:bg-shell">
          <div className="hidden h-9 items-center px-3.5 text-[13px] text-text-dim lg:flex">{t("변경 사항")}</div>
          {change && (
            <PublishForm
              key={picked.length ? "picked" : `${change.id} ${change.kind}`}
              change={change}
              targets={targets}
              isPicked={picked.length > 0}
              results={results}
              blanks={checked?.blanks}
              canPick={changes.length > 1}
              isSaving={isSaving}
              onPublish={(message) => void publish(targets, message)}
              onMakePublic={() => checked && !isSetting(change) && makePublic(change, checked.texts[0].before)}
            >
              {change.isStale && <StaleNotice change={change} onAccept={() => accept(change)} onUndo={() => undo(change)} />}
              {(targets.includes(change) ? targets : [change]).map((target) => (
                <LinkNotice key={target.id} change={target} posts={posts} isNamed={targets.length > 1} />
              ))}
            </PublishForm>
          )}
          {uploads.length > 0 && <div className={cn("px-4 pb-[18px] lg:hidden", !change && "pt-4")}>{steps}</div>}
          <ChangeList changes={changes} picked={picked} current={change?.id} onUndo={undo} />
          <TemplateSection updater={updater} installed={installed} onAsk={setConfirm} />
          <CommitHistory commits={commits} className={cn(change && "max-lg:hidden")} />
        </div>
        <div className="lg:flex lg:min-w-0 lg:flex-1 lg:flex-col">
          {change && (
            <div className="hidden h-tabs shrink-0 bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex">
              <div className="flex max-w-80 items-center gap-2 border-t-2 border-r border-t-accent bg-editor px-3.5 text-[13px] text-text-strong">
                <Icon name={change.kind === "blog" ? "sliders" : "branch"} size={14} />
                <span className="truncate">{change.title}</span>
              </div>
            </div>
          )}
          {change && !checked && !failure && <div aria-hidden="true" className="progress" />}
          <section aria-label={t("달라진 부분")} className="flex min-h-0 flex-1 flex-col py-3.5 lg:overflow-y-auto">
            {!change ? (
              <p className="m-auto py-12 text-[15px] text-text-dim max-lg:hidden">{t("바뀐 내용이 없습니다.")}</p>
            ) : failure ? (
              <LoadFailed title={change.kind === "about" ? t("정보를 불러오지 못했습니다") : change.kind === "blog" ? t("설정을 불러오지 못했습니다") : t("글을 불러오지 못했습니다")} message={failure} onRetry={retry} />
            ) : (
              checked &&
              (change.kind === "blog" ? (
                <SettingTable before={parseSettings(checked.texts[0].before)} after={parseSettings(checked.texts[0].after)} />
              ) : (
                <>
                  <h2 className="px-4 pb-3 text-[13px] text-text-dim lg:px-5">
                    {change.kind === "new" ? t("새로 올릴 내용") : t("지금 블로그와 달라진 부분")}
                  </h2>
                  <Differences texts={checked.texts} />
                </>
              ))
            )}
          </section>
          <ProgressPanel label={t("진행 상황")} status={uploads[0] && statusOf(uploads[0], uploads[0].items.find(({ isPrivate }) => !isPrivate) ?? uploads[0].items[0])}>
            {steps}
          </ProgressPanel>
          {/* 휴대폰에서는 달라진 부분을 먼저 본다 */}
          {change && <CommitHistory commits={commits} className="lg:hidden" />}
        </div>
      </main>
      <MobileNav screen="changes" changeCount={changes.length} />
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} />
    </AdminShell>
  );
}
