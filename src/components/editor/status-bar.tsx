"use client";

import { useOffline } from "next/offline";
import { useTranslation } from "react-i18next";
import { TerminalButton } from "@/components/ui/terminal-window";
import { isCurrent } from "@/config/navigation";
import { useCurrentPath, useLoading } from "@/hooks/use-navigation";
import { useScrollPercent } from "@/hooks/use-scroll";
import { useHasOpenedTerminal } from "@/hooks/use-terminal";
import { isPostPath } from "@/lib/posts/translation";
import { StatusFrame, StatusLoading } from "./status-frame";

export function StatusBar({ postCount }: { postCount: number }) {
  const { t } = useTranslation();
  const pathname = useCurrentPath();
  const percent = useScrollPercent();
  const offline = useOffline();
  const { path } = useLoading();
  const hasOpenedTerminal = useHasOpenedTerminal();
  return (
    <StatusFrame branch="main" isOffline={offline}>
      <TerminalButton label={t("터미널")} title={t("터미널 (Ctrl+`)")} className={hasOpenedTerminal ? undefined : "terminal-hint"} />
      {offline && <span className="text-hash">{t("연결 끊김")}</span>}
      {path && <StatusLoading>{isPostPath(path) ? t("글을 불러오는 중") : t("글 목록을 불러오는 중")}</StatusLoading>}
      <span className="ml-auto tabular-nums">{percent}%</span>
      <span>{t("글 {{count}}개", { count: postCount })}</span>
      <span>UTF-8</span>
      <span>{isCurrent("/", pathname) ? "TypeScript" : "Markdown"}</span>
    </StatusFrame>
  );
}
