"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { Button, buttonStyle } from "@/components/ui/button";
import { usePlan } from "@/hooks/use-plan";
import type { usePublish } from "@/hooks/use-publish";
import type { Blank } from "@/lib/admin/blanks";
import { defaultMessage, type Change } from "@/lib/admin/changes";
import { findLinking } from "@/lib/admin/check";
import { isDemo } from "@/lib/admin/demo";
import { discardDraft } from "@/lib/admin/discard";
import { draftStore, profileStore, removalStore } from "@/lib/admin/drafts";
import type { RepoFile } from "@/lib/admin/github";
import type { ManagedPost } from "@/lib/admin/posts";
import { editPath as toEdit } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import type { Account } from "../account-menu";
import { AdminShell } from "../admin-shell";
import { ConfirmDialog, type Confirm } from "../confirm-dialog";
import { AccountStatus, DemoBar } from "../demo-badge";
import { FIELD } from "../editor/field";
import { LoadFailed } from "../editor/load-failed";
import { MobileNav } from "../mobile-nav";
import { ChangeList } from "./change-list";
import { DiffView } from "./diff-view";
import { PublishSteps } from "./publish-steps";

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

/** 되돌리면 사라지는 내용이 있을 때만 묻는다 */
function toUndo(change: Change): Confirm | null {
  if (change.kind === "delete") return null;
  const run = () => discardDraft(change.id);
  if (change.kind === "profile") {
    return {
      title: "정보 화면을 되돌릴까요?",
      description: "이 브라우저에서 고친 내용을 버리고 GitHub에 있는 내용으로 돌아갑니다. 버린 내용은 되살릴 수 없습니다.",
      action: "되돌리기",
      run,
    };
  }
  return change.kind === "new"
    ? {
        title: `«${change.title}» 글을 삭제할까요?`,
        description: "아직 올리지 않은 글이라 이 브라우저에서 바로 지워지고 되살릴 수 없습니다.",
        action: "삭제",
        run,
      }
    : {
        title: `«${change.title}» 글을 되돌릴까요?`,
        description: "이 브라우저에서 고친 내용을 버리고 GitHub에 있는 글로 돌아갑니다. 버린 내용은 되살릴 수 없습니다.",
        action: "되돌리기",
        run,
      };
}

/** GitHub 에 지금 있는 것에 덮어쓰기로 한다 */
function accept(change: Change) {
  if (change.kind === "edit") draftStore.save({ ...change.draft, sha: change.post.sha });
  if (change.kind === "profile") profileStore.save({ ...change.draft, sha: change.sha });
  if (change.kind === "delete") removalStore.save({ ...change.removal, sha: change.post.sha });
}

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

  const steps = <PublishSteps publishing={publishing} />;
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
              isSaving={isSaving}
              onPublish={(message) => publish(change, message)}
            >
              {change.isStale && <StaleNotice change={change} onAccept={() => accept(change)} onUndo={() => undo(change)} />}
              <LinkNotice change={change} posts={posts} />
              {checked && checked.blanks.length > 0 && <BlankNotice id={change.id} blanks={checked.blanks} />}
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
              <LoadFailed what={change.kind === "profile" ? "정보를" : "글을"} message={failure} onRetry={retry} />
            ) : (
              checked && (
                <>
                  <h2 className="px-4 pb-3 text-[13px] text-text-dim lg:px-5">
                    {change.kind === "new" ? "새로 올릴 내용" : "지금 블로그와 달라진 부분"}
                  </h2>
                  <DiffView before={checked.before} after={checked.after} />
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

type PublishFormProps = {
  change: Change;
  /** 다 확인하기 전에는 undefined */
  problems?: string[];
  isSaving: boolean;
  onPublish: (message: string) => void;
  children: ReactNode;
};

function PublishForm({ change, problems, isSaving, onPublish, children }: PublishFormProps) {
  const [typed, setTyped] = useState<string>();
  const message = typed ?? defaultMessage(change);
  return (
    <div className="flex flex-col gap-2 px-4 pt-4 pb-[18px] lg:px-3.5 lg:pt-0 lg:pb-3.5">
      <textarea
        aria-label="변경 내용 메모"
        value={message}
        onChange={(event) => setTyped(event.target.value)}
        className={cn(FIELD, "thin-scroll block h-[76px] resize-none py-2 leading-normal lg:h-16 lg:text-[13px]")}
      />
      <div className="grid lg:[&>button]:h-8">
        <Button
          onClick={() => onPublish(message.trim() || defaultMessage(change))}
          disabled={isSaving || change.isStale || problems === undefined || problems.length > 0}
        >
          {isDemo ? "발행해 보기" : isSaving ? "발행하는 중…" : "발행하기"}
        </Button>
      </div>
      {children}
      {problems && problems.length > 0 && (
        <Notice color="border-hash/50">
          <p className="font-bold text-hash">발행하기 전에 고쳐 주세요</p>
          <ul className="mt-1 flex flex-col gap-1">
            {problems.map((problem) => (
              <li key={problem} className="wrap-anywhere">
                {problem}
              </li>
            ))}
          </ul>
        </Notice>
      )}
    </div>
  );
}

const Notice = ({ color, children }: { color: string; children: ReactNode }) => (
  <div role="alert" className={cn("rounded-md border px-3 py-2.5 text-sm leading-relaxed lg:text-[13px]", color)}>
    {children}
  </div>
);

const SMALL = cn(buttonStyle("outline"), "h-11 px-3 text-sm lg:h-[30px] lg:px-3 lg:text-[13px]");

function StaleNotice({ change, onAccept, onUndo }: { change: Change; onAccept: () => void; onUndo: () => void }) {
  return (
    <Notice color="border-syntax-number/60">
      <p className="font-bold text-syntax-number">그 사이 GitHub의 {change.kind === "profile" ? "정보가" : "글이"} 바뀌었습니다</p>
      <p className="mt-1">달라진 부분을 확인하고 어떻게 할지 골라 주세요.</p>
      <div className="mt-2.5 flex gap-2">
        <button type="button" onClick={onAccept} className={SMALL}>
          {change.kind === "delete" ? "그래도 삭제" : change.kind === "profile" ? "내 것으로 덮어쓰기" : "내 글로 덮어쓰기"}
        </button>
        <button type="button" onClick={onUndo} className={SMALL}>
          되돌리기
        </button>
      </div>
    </Notice>
  );
}

/** 블로그에서 사라지는 글을 다른 글이 링크하고 있으면 알린다 */
function LinkNotice({ change, posts }: { change: Change; posts: ManagedPost[] }) {
  if (change.kind === "profile") return null;
  const leaves = change.post?.status === "published" && (change.kind === "delete" || !change.draft?.document.published);
  const linking = leaves ? findLinking(change.id, posts) : [];
  if (!linking.length) return null;
  return (
    <Notice color="border-syntax-number/60">
      <p className="font-bold text-syntax-number">이 글로 가는 링크가 있는 글 {linking.length}개</p>
      <p className="mt-1">{linking.map(({ title }) => title).join(", ")}. 발행하면 그 링크는 열리지 않습니다.</p>
    </Notice>
  );
}

/** 비워도 되는 항목이라 발행을 막지 않는다 */
const BlankNotice = ({ id, blanks }: { id: string; blanks: Blank[] }) => (
  <section aria-label="비어 있는 항목" className="rounded-md border border-syntax-number/60 px-3 pt-2.5 pb-1 text-sm leading-relaxed lg:text-[13px]">
    <p className="font-bold text-syntax-number">비어 있는 항목이 있습니다</p>
    <p className="mb-2">이대로 발행해도 됩니다.</p>
    <ul>
      {blanks.map(({ part, name, detail }) => (
        <li key={part} className="border-t py-2">
          <div className="flex items-center justify-between gap-2.5">
            <b className="text-text-strong">{name}</b>
            <a href={toEdit(id, part)} aria-label={`${name} 채우기`} className="-mx-1.5 -my-3 flex h-11 shrink-0 items-center px-1.5 text-link lg:m-0 lg:h-auto lg:px-0">
              채우기
            </a>
          </div>
          <p className="text-text-dim">{detail}</p>
        </li>
      ))}
    </ul>
  </section>
);
