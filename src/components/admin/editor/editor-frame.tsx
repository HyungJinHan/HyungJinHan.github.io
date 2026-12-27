"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { FileTab, TabBar } from "@/components/editor/tab-bar";
import { BackLink, TopBar, TopSpace } from "@/components/editor/top-bar";
import { Icon } from "@/components/icons";
import { smallButtonStyle } from "@/components/ui/button";
import { useIsDesktop } from "@/hooks/use-media";
import { useVisibleArea } from "@/hooks/use-visible-area";
import { changesPath, LIST_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import type { Account } from "../account-menu";
import { AdminShell } from "../admin-shell";
import { ChangedDot } from "../changed-dot";
import { DemoBar } from "../demo-badge";
import { blockFileDrop } from "./file-drop";
import { LoadFailed } from "./load-failed";
import { savedText } from "./saved-notice";

type EditorFrameProps = {
  id: string;
  account: Account;
  screen: "edit" | "about";
  changeCount: number;
  title: string;
  /** PC 의 탭에서 제목 앞과 뒤에 놓는 표시 */
  icon: ReactNode;
  badge?: ReactNode;
  /** 쓰는 본문. 불러오는 중에는 없다 */
  body?: string;
  /** 불러오는 것의 이름 */
  /** 불러오지 못했을 때의 제목 */
  failureTitle?: string;
  failure: string | null;
  onRetry: () => void;
  isChanged: boolean;
  hasFailed: boolean;
  children: ReactNode;
};

/** 글과 정보 화면을 쓰는 화면의 틀. 휴대폰은 화면 전체를 쓴다 */
export function EditorFrame({ id, account, screen, changeCount, title, icon, badge, body, failureTitle, failure, onRetry, isChanged, hasFailed, children }: EditorFrameProps) {
  const { t } = useTranslation();
  const area = useVisibleArea(!useIsDesktop());
  const isReady = body !== undefined;
  const saved = savedText(hasFailed, isChanged);
  const count = t("{{count}}자", { count: body?.replace(/\s/g, "").length ?? 0 });
  return (
    <AdminShell
      account={account}
      screen={screen}
      changeCount={changeCount}
      isLoading={!isReady && !failure}
      status={
        isReady && (
          <>
            <span role="status" className={hasFailed ? "text-hash" : undefined}>
              {saved}
            </span>
            <span className="ml-auto tabular-nums">{count}</span>
            <span>UTF-8</span>
            <span>Markdown</span>
          </>
        )
      }
    >
      <main
        style={area}
        onDragOver={blockFileDrop}
        onDrop={blockFileDrop}
        className="fixed inset-x-0 z-10 flex h-dvh bg-editor px-safe lg:top-title lg:bottom-status transition-[left] duration-200 lg:left-side lg:h-auto"
      >
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            // 화면 전체를 감싼 main 이 이미 양옆을 비운다
            className="static px-0"
            title={title}
            left={<BackLink href={LIST_PATH} label={t("글 목록으로")} />}
            right={
              isChanged ? (
                <a href={changesPath(id)} className="flex h-12 shrink-0 items-center px-3.5 text-[15px] text-link">
                  {screen === "about" ? t("적용") : t("업로드")}
                </a>
              ) : (
                <TopSpace />
              )
            }
          >
            <DemoBar />
          </TopBar>
          <TabBar>
            <FileTab as="h1" icon={icon} title={title}>
              {badge}
              {isChanged && <ChangedDot />}
            </FileTab>
            {isChanged && (
              <a href={changesPath(id)} className={cn(smallButtonStyle("primary"), "my-0.5 mr-2.5 ml-auto")}>
                <Icon name="upload" size={14} />
                {screen === "about" ? t("적용 준비") : t("업로드 준비")}
              </a>
            )}
          </TabBar>
          {!isReady && !failure && <div aria-hidden="true" className="progress" />}
          {!isReady && failure && <LoadFailed title={failureTitle} message={failure} onRetry={onRetry} />}
          {isReady && children}
          {isReady && (
            <div className="flex justify-between border-t bg-shell px-4 pt-1.5 pb-[calc(8px+env(safe-area-inset-bottom))] text-xs text-text-dim lg:hidden">
              <span className={hasFailed ? "text-hash" : undefined}>{saved}</span>
              <span className="tabular-nums">{count}</span>
            </div>
          )}
        </div>
      </main>
    </AdminShell>
  );
}
