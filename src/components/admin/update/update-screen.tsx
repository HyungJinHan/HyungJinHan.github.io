"use client";

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { CommandLine } from "@/components/terminal/command-line";
import { BottomPanel } from "@/components/ui/bottom-panel";
import { useIsDesktop } from "@/hooks/use-media";
import type { Progress, useTemplateUpdate } from "@/hooks/use-template-update";
import { isDemo } from "@/lib/admin/demo";
import { t } from "@/lib/i18n";
import { clashKeys } from "@/lib/update/plan";
import { cn } from "@/lib/utils";
import type { Account } from "../account-menu";
import { AdminShell } from "../admin-shell";
import { ProgressPanel, ProgressRow } from "../changes/progress-panel";
import { PublishStepList, type Status } from "../changes/step-list";
import { ConfirmDialog, type Confirm } from "../confirm-dialog";
import { AccountStatus, DemoBar } from "../demo-badge";
import { LoadFailed } from "../editor/load-failed";
import { MobileNav } from "../mobile-nav";
import { useRevertQuestion } from "./template-section";
import { fileName, UpdateFiles } from "./update-files";
import { UpdateFileView } from "./update-file";
import { UpdateForm, useActionName } from "./update-form";

type UpdateScreenProps = {
  updater: ReturnType<typeof useTemplateUpdate>;
  account: Account;
  changeCount: number;
  editPath?: string;
  postCount: number;
};

/** 템플릿의 새 버전을 가져온다. 바뀔 내용을 먼저 보이고, 누르기 전에는 아무것도 바꾸지 않는다 */
export function UpdateScreen({ updater, account, changeCount, editPath, postCount }: UpdateScreenProps) {
  const { t } = useTranslation();
  const { plan, progress, picks, isLatest, failure, pick, revert, reload } = updater;
  const [selected, setSelected] = useState<string>();
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  /** 휴대폰에서 창으로 보고 있는 파일 */
  const [opened, setOpened] = useState<string>();
  const [isViewing, setIsViewing] = useState(false);
  const isWide = useIsDesktop();
  const detail = useRef<HTMLElement>(null);
  const files = plan?.files ?? [];
  const file =
    files.find(({ path }) => path === selected) ?? files.find((item) => clashKeys(item).length) ?? files.find(({ kind }) => kind === "merge") ?? files[0];
  /** 휴대폰에서는 골라야 할 것을 맨 위에 둔다 */
  const isChoosing = !progress && file !== undefined && clashKeys(file).length > 0;
  const viewed = files.find(({ path }) => path === opened);
  const versions = progress ?? plan;
  const isLoading = !versions && !isLatest && !failure;

  const question = useRevertQuestion(revert);
  /** 끝난 것을 화면에서 지웠다 */
  const [cleared, setCleared] = useState<Progress>();
  const shown = progress && progress !== cleared ? progress : null;
  const isFinished = progress?.step === "done" || progress?.failure;
  const status = shown ? statusOf(shown) : undefined;
  return (
    <AdminShell
      account={account}
      screen="update"
      changeCount={changeCount}
      editPath={editPath}
      progress={{ status }}
      isLoading={isLoading}
      status={
        <>
          <AccountStatus login={account.login} />
          <span className="ml-auto">{t("글 {{count}}개", { count: postCount })}</span>
        </>
      }
    >
      <div className="sticky top-0 z-20 border-b bg-shell px-safe pt-[env(safe-area-inset-top)] lg:hidden">
        <h1 className="flex h-12 items-center justify-center font-medium text-text-strong">{t("업데이트")}</h1>
        <DemoBar />
      </div>
      <main className="flex flex-col px-safe pb-nav lg:fixed lg:inset-x-0 lg:top-title lg:bottom-status lg:left-12 lg:flex-row lg:p-0">
        <div className="max-lg:contents lg:w-[300px] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:bg-shell lg:pb-3.5">
          <div className="hidden h-9 items-center px-3.5 text-[13px] text-text-dim lg:flex">{t("업데이트")}</div>
          <div className="px-4 pt-4 break-keep lg:px-3.5 lg:pt-0">
            {versions && (
              <>
                <p className="flex items-center gap-2.5 font-mono text-lg font-bold text-text-dim lg:text-base">
                  {versions.from}
                  <Icon name="arrow" size={15} />
                  <span className="text-syntax-number">{versions.to}</span>
                </p>
                <p className="mt-2 mb-3 text-sm leading-relaxed lg:text-[13px]">{t("글과 사진, 내 정보는 바뀌지 않습니다.")}</p>
              </>
            )}
            <UpdateForm updater={updater} onRevert={() => setConfirm(question)} />
          </div>
          <ProgressRow status={status} className="order-2 mt-4" />
          {plan && (
            <div className="order-3">
              <UpdateFiles
                files={files}
                picks={picks}
                current={isWide || isChoosing ? file?.path : isViewing ? opened : undefined}
                isRevert={plan.kind === "revert"}
                needsPermission={!plan.permission.isAllowed}
                onSelect={(path) => {
                  const target = files.find((item) => item.path === path)!;
                  if (!isWide && !clashKeys(target).length) {
                    setOpened(path);
                    return setIsViewing(true);
                  }
                  setSelected(path);
                  // 휴대폰에서 골라야 할 것은 맨 위에 있다
                  requestAnimationFrame(() => detail.current?.scrollIntoView({ block: "nearest" }));
                }}
              />
            </div>
          )}
        </div>
        <div className={cn("lg:flex lg:min-w-0 lg:flex-1 lg:flex-col", isChoosing ? "order-1" : "order-4")}>
          {file && (
            <div className="hidden h-tabs shrink-0 bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex">
              <div title={file.path} className="flex max-w-80 items-center gap-2 border-t-2 border-r border-t-accent bg-editor px-3.5 text-[13px] text-text-strong">
                <Icon name="branch" size={14} />
                <span className="truncate">{fileName(file.path)}</span>
              </div>
            </div>
          )}
          {isLoading && <div aria-hidden="true" className="progress" />}
          <section
            ref={detail}
            aria-label={t("달라진 부분")}
            className={cn("flex min-h-0 flex-1 scroll-mt-24 scroll-mb-nav flex-col py-3.5 max-lg:mt-2 lg:overflow-y-auto", plan && !isChoosing && !failure && "max-lg:hidden")}
          >
            {failure ? (
              <LoadFailed title={t("업데이트를 준비하지 못했습니다")} message={failure} onRetry={reload} />
            ) : plan && file ? (
              <>
                <h2 className="px-4 pb-2 font-mono text-[13px] text-text-strong lg:hidden">{fileName(file.path)}</h2>
                <UpdateFileView file={file} read={plan.read} isRevert={plan.kind === "revert"} picks={picks} isLocked={progress !== null} onPick={pick} />
              </>
            ) : (
              isLoading && <p className="m-auto py-12 text-[15px] text-text-dim">{t("바뀔 내용을 확인하고 있습니다.")}</p>
            )}
          </section>
          <ProgressPanel onClear={shown && isFinished ? () => setCleared(shown) : undefined}>
            <CommandLine command={shown ? `${shown.kind} ${shown.from} ${shown.to}` : ""} />
            {shown && <PublishStepList at={shown} />}
            {(shown || !progress) && !isLatest && !failure && (
              <p className="break-keep text-text-dim">
                <Result updater={updater} />
              </p>
            )}
          </ProgressPanel>
        </div>
      </main>
      {plan && viewed && (
        <BottomPanel
          title={fileName(viewed.path)}
          height={440}
          closeBelow={160}
          open={isViewing && !isWide}
          onOpenChange={setIsViewing}
          tabs={[
            {
              label: fileName(viewed.path),
              content: (
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-3.5">
                  <UpdateFileView file={viewed} read={plan.read} isRevert={plan.kind === "revert"} picks={picks} isLocked={progress !== null} onPick={pick} />
                </div>
              ),
            },
          ]}
        />
      )}
      <MobileNav screen="changes" changeCount={changeCount} />
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} />
    </AdminShell>
  );
}

function statusOf({ step, failure }: Progress): Status {
  if (failure) return { state: "fail", text: failure.message };
  if (step === "done") return { state: "done", text: isDemo ? t("체험이라 저장하지 않았습니다") : t("블로그에 반영됐습니다") };
  return { state: "run", text: step === "save" ? t("저장하는 중입니다") : t("블로그를 만드는 중입니다") };
}

function Result({ updater: { plan, progress } }: Pick<UpdateScreenProps, "updater">) {
  const { t } = useTranslation();
  const action = useActionName(plan?.kind);
  if (!progress) {
    if (plan?.permission.isAllowed === false) return t("GitHub에서 권한을 허용하면 이어서 진행합니다.");
    return t("{{action}}를 누르면 진행 상황이 여기에 나옵니다. 보통 몇 분 걸립니다.", { action });
  }
  const { failure, step } = progress;
  if (failure) {
    return (
      <>
        <span className="text-hash">{failure.message}</span>
        {failure.url && (
          <a href={failure.url} target="_blank" rel="noopener" className="ml-2 text-link hover:underline">
            {t("GitHub에서 까닭 보기")}
          </a>
        )}
      </>
    );
  }
  if (step === "save") {
    return (
      <>
        <b className="text-syntax-number">{t("저장이 끝날 때까지 닫지 마세요.")}</b> {t("그 뒤에는 닫아도 이어집니다.")}
      </>
    );
  }
  if (step !== "done") return t("보통 몇 분 걸립니다. 다른 화면으로 옮겨도 이어집니다.");
  return isDemo ? t("체험이라 블로그와 파일은 그대로입니다.") : t("블로그에 반영됐습니다.");
}
