"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { SideFrame } from "@/components/editor/side-frame";
import { FileTab, TabBar } from "@/components/editor/tab-bar";
import { Icon } from "@/components/icons";
import { smallButtonStyle } from "@/components/ui/button";
import { useAdminSide, useOpenChanges } from "@/hooks/use-admin-side";
import { useCommits } from "@/hooks/use-commits";
import { usePicks } from "@/hooks/use-drafts";
import { useIsDesktop } from "@/hooks/use-media";
import { usePlan } from "@/hooks/use-plan";
import type { usePublish } from "@/hooks/use-publish";
import { useScrollMemory } from "@/hooks/use-scroll-memory";
import type { useTemplateUpdate } from "@/hooks/use-template-update";
import { isSetting, type Change } from "@/lib/admin/changes";
import { isPicked } from "@/lib/admin/picks";
import { findRevertible } from "@/lib/admin/uploads";
import { restore } from "@/lib/admin/discard";
import type { RepoFile } from "@/lib/admin/github";
import type { ManagedPost } from "@/lib/admin/posts";
import { changesPath, LIST_PATH } from "@/lib/admin/route";
import { parseSettings } from "@/lib/blog-settings";
import { accept, makePublic } from "@/lib/admin/settle";
import { cn } from "@/lib/utils";
import type { Account } from "../account-menu";
import { AdminBar } from "../admin-bar";
import { AdminShell } from "../admin-shell";
import { ConfirmDialog, type Confirm } from "../confirm-dialog";
import { AccountStatus, DemoBar } from "../demo-badge";
import { LoadFailed } from "../editor/load-failed";
import { SIDEBAR } from "../editor/sidebar-head";
import { ListTab } from "../list-tab";
import { MobileNav } from "../mobile-nav";
import { TemplateSection } from "../update/template-section";
import { ChangeList } from "./change-list";
import { CommitHistory } from "./commit-history";
import { CommitScreen, CommitTab, CommitView } from "./commit-screen";
import { Differences } from "./diff-view";
import { LinkNotice, Notice, StaleNotice } from "./notices";
import { actionOf, PublishForm } from "./publish-form";
import { ProgressPanel, ProgressRow } from "./progress-panel";
import { PublishSteps } from "./publish-steps";
import { SettingTable } from "./setting-table";
import { toUndo } from "./undo";
import { statusOf } from "./upload-row";

type ChangesProps = {
  /** 열어 둔 화면. 옆 칸만 열려 있으면 없다 */
  screen?: "changes" | "commit";
  /** 보고 있는 것. 글을 쓰고 있으면 그 글이다 */
  id: string;
  /** 열어 둔 커밋 */
  sha?: string;
  changes: Change[];
  posts: ManagedPost[];
  token: string;
  account: Account;
  publisher: ReturnType<typeof usePublish>;
  updater: ReturnType<typeof useTemplateUpdate>;
  installed: string;
  refresh: (token: string) => Promise<RepoFile[]>;
  onExpire: () => void;
};

/**
 * 변경 사항의 옆 칸과, 거기에서 고른 것을 보이는 탭. PC 의 옆 칸은 어느 화면에서나 열리고, 휴대폰은 한 화면에 이어서 보인다.
 * 담은 것을 한꺼번에 올린다. 담은 것이 없으면 보고 있는 것 하나만 올린다. 쓰다 만 다른 글이 함께 올라가지 않는다
 */
export function Changes({ screen, id, sha, changes, posts, token, account, publisher, updater, installed, refresh, onExpire }: ChangesProps) {
  const { t } = useTranslation();
  const isWide = useIsDesktop();
  const { side } = useAdminSide();
  const { uploads, shown, isSaving, publish, revert, clear } = publisher;
  const picks = usePicks();
  const picked = changes.filter((item) => isPicked(item, picks));
  const change = changes.find((item) => item.id === id) ?? picked[0] ?? changes[0];
  const targets = picked.length || !change ? picked : [change];
  const { checked, results, failure, retry } = usePlan({ change, targets, posts, token, refresh, onExpire, isReviewing: screen === "changes" });
  // 올리거나 업데이트해서 커밋이 늘면 다시 읽는다
  const commits = useCommits(token, `${uploads.filter(({ step }) => step !== "save").length} ${updater.isRunning}`);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const undo = (target: Change) => {
    const question = toUndo(target);
    if (question) setConfirm(question);
    else restore(target);
  };

  // 글이나 설정에서 «업로드 준비»를 눌러 왔을 때도 옆 칸에 올리는 버튼이 보이게 한다
  useOpenChanges(screen !== undefined);
  // PC 에서는 보일 것이 없으면 빈 화면 대신 글 목록을 보인다
  const isEmpty = isWide && screen === "changes" && !change && !shown.length;
  useEffect(() => {
    if (isEmpty) location.replace(LIST_PATH);
  }, [isEmpty]);
  const list = useScrollMemory(screen === "changes" && !isWide);

  // 설정을 또 고치고 있으면 그것부터 올리거나 버려야 한다
  const revertible = isSaving || changes.some(({ kind }) => kind === "blog") ? undefined : findRevertible(uploads);
  const askRevert = () =>
    setConfirm({
      title: t("적용하기 전으로 되돌릴까요?"),
      description: t("블로그 설정만 되돌립니다. 그 뒤에 올린 글과 고친 내용은 그대로 둡니다."),
      action: t("되돌리기"),
      run: () => void revert(revertible!.item.applied!),
    });
  const [latest] = shown;
  const status = latest && statusOf(latest, latest.items.find(({ isPrivate }) => !isPrivate) ?? latest.items[0]);

  const form = change && (
    <PublishForm
      key={picked.length ? "picked" : `${change.id} ${change.kind}`}
      change={change}
      targets={targets}
      isPicked={picked.length > 0}
      results={results}
      blanks={checked?.blanks}
      canPick={changes.length > 1}
      isSaving={isSaving}
      onPublish={(message) => {
        // 올리고 나면 고치던 것이 사라진다. 진행 상황이 있는 화면에서 올린다
        if (screen !== "changes") location.assign(changesPath(change.id));
        void publish(targets, message);
      }}
      onMakePublic={() => checked && !isSetting(change) && makePublic(change, checked.texts[0].before)}
    >
      {/* 변경 사항 화면에서는 달라진 부분이 나올 자리에 적는다 */}
      {failure && screen !== "changes" && (
        <Notice color="border-hash/50">
          <p>{failure}</p>
          <button type="button" onClick={retry} className={cn(smallButtonStyle(), "mt-2")}>
            {t("다시 시도")}
          </button>
        </Notice>
      )}
      {change.isStale && <StaleNotice change={change} onAccept={() => accept(change)} onUndo={() => undo(change)} />}
      {(targets.includes(change) ? targets : [change]).map((target) => (
        <LinkNotice key={target.id} change={target} posts={posts} isNamed={targets.length > 1} />
      ))}
    </PublishForm>
  );
  const lists = (
    <>
      <ChangeList changes={changes} picked={picked} current={screen === "commit" ? undefined : change?.id} onUndo={undo} />
      <TemplateSection updater={updater} installed={installed} onAsk={setConfirm} />
    </>
  );
  /** 다 올려서 남은 것이 없으면 방금 올린 커밋을 보인다. 휴대폰은 목록이 이어진다 */
  const uploaded = isWide && screen === "changes" && !change ? latest?.sha : undefined;
  const opened = sha ?? uploaded;
  const commit = opened ? { sha: opened, known: commits?.find((item) => item.sha === opened), posts, token, onExpire } : undefined;
  const history = <CommitHistory commits={commits} current={opened} />;

  return (
    <>
      {isWide && side === "changes" && (
        <SideFrame title={t("변경 사항")} className={SIDEBAR}>
          {form}
          {lists}
          {history}
        </SideFrame>
      )}
      {/* 휴대폰에서는 커밋을 보고 돌아와도 보던 자리가 그대로다 */}
      {(screen === "changes" || (screen === "commit" && !isWide)) && (
        <div ref={list} hidden={screen !== "changes"}>
          <AdminShell
            account={account}
            screen="changes"
            changeCount={changes.length}
            progress={{ status }}
            isLoading={change && !checked && !failure}
            status={
              <>
                <AccountStatus login={account.login} />
                <span className="ml-auto">{t("글 {{count}}개", { count: posts.length })}</span>
              </>
            }
          >
            <AdminBar account={account} as="h1" title={t("변경 사항")}>
              <DemoBar />
            </AdminBar>
            <main className="px-safe pb-nav transition-[left] duration-200 lg:fixed lg:inset-x-0 lg:top-title lg:bottom-status lg:left-side lg:flex lg:flex-col lg:p-0">
              {!isWide && (
                <>
                  {form}
                  <ProgressRow status={status} />
                  {lists}
                </>
              )}
              <TabBar>
                <ListTab />
                {change && <FileTab icon={<Icon name={change.kind === "blog" ? "sliders" : "branch"} size={14} />} title={change.title} />}
                {uploaded && commit && <CommitTab {...commit} />}
              </TabBar>
              {change && !checked && !failure && <div aria-hidden="true" className="progress" />}
              {uploaded && commit && <CommitView {...commit} />}
              {!uploaded && (
                <section aria-label={t("달라진 부분")} className={cn("flex min-h-0 flex-1 flex-col py-3.5 lg:overflow-y-auto", !change && "max-lg:hidden")}>
                  {!change ? null : failure ? (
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
              )}
              <ProgressPanel onClear={clear}>
                <PublishSteps uploads={shown} action={actionOf(targets, picked.length > 0)} onRevert={revertible && { upload: revertible.upload, run: askRevert }} />
              </ProgressPanel>
              {/* 휴대폰에서는 달라진 부분을 먼저 본다 */}
              {!isWide && history}
            </main>
            <MobileNav screen="changes" changeCount={changes.length} />
          </AdminShell>
        </div>
      )}
      {screen === "commit" && commit && <CommitScreen {...commit} account={account} changeCount={changes.length} />}
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
