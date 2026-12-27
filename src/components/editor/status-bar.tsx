"use client";

import { useOffline } from "next/offline";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { TerminalButton } from "@/components/ui/terminal-window";
import { isCurrent } from "@/config/navigation";
import { useCurrentPath, useLoading } from "@/hooks/use-navigation";
import { useScrollPercent } from "@/hooks/use-scroll";
import { useHasOpenedTerminal } from "@/hooks/use-terminal";
import { isPostPath } from "@/lib/posts/translation";
import { cn } from "@/lib/utils";

export function StatusBar({ postCount }: { postCount: number }) {
  const { t } = useTranslation();
  const pathname = useCurrentPath();
  const percent = useScrollPercent();
  const offline = useOffline();
  const { path } = useLoading();
  const hasOpenedTerminal = useHasOpenedTerminal();
  return (
    <footer className="fixed inset-x-0 bottom-0 z-20 hidden h-status items-center gap-[18px] border-t bg-shell pr-4 text-xs text-text-dim lg:flex">
      <span
        aria-hidden="true"
        className={cn("flex h-status w-[34px] items-center justify-center text-white", offline ? "bg-danger" : "bg-remote")}
      >
        <Icon name={offline ? "offline" : "code"} size={14} />
      </span>
      <span className="flex items-center gap-[5px]">
        <Icon name="branch" size={13} />
        main
      </span>
      <TerminalButton label={t("터미널")} title={t("터미널 (Ctrl+`)")} className={hasOpenedTerminal ? undefined : "terminal-hint"} />
      {offline && <span className="text-hash">{t("연결 끊김")}</span>}
      {path && (
        <span className="flex items-center gap-1.5">
          <Icon name="sync" size={12} className="animate-spin" />
          {isPostPath(path) ? t("글을 불러오는 중") : t("글 목록을 불러오는 중")}
        </span>
      )}
      <span className="ml-auto tabular-nums">{percent}%</span>
      <span>{t("글 {{count}}개", { count: postCount })}</span>
      <span>UTF-8</span>
      <span>{isCurrent("/", pathname) ? "TypeScript" : "Markdown"}</span>
    </footer>
  );
}
