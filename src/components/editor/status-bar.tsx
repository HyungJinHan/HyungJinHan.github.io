"use client";

import { useOffline } from "next/offline";
import { Icon } from "@/components/icons";
import { isCurrent } from "@/config/navigation";
import { useCurrentPath, useLoading } from "@/hooks/use-navigation";
import { useScrollPercent } from "@/hooks/use-scroll";
import { toggleTerminal, useHasOpenedTerminal, useTerminalHeight } from "@/hooks/use-terminal";
import { cn } from "@/lib/utils";

export function StatusBar({ postCount }: { postCount: number }) {
  const pathname = useCurrentPath();
  const percent = useScrollPercent();
  const offline = useOffline();
  const { path } = useLoading();
  const hasOpenedTerminal = useHasOpenedTerminal();
  const isTerminalOpen = useTerminalHeight() > 0;
  return (
    <footer data-status-bar className="fixed inset-x-0 bottom-0 z-20 hidden h-status items-center gap-[18px] border-t bg-shell pr-4 text-xs text-text-dim lg:flex">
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
      <button
        type="button"
        aria-expanded={isTerminalOpen}
        title="터미널 (Ctrl+`)"
        onClick={toggleTerminal}
        className={cn("-mx-1.5 flex h-full items-center gap-[5px] px-1.5 transition-colors hover:bg-hover hover:text-text-strong", isTerminalOpen && "text-text-strong", !hasOpenedTerminal && "terminal-hint")}
      >
        <Icon name="terminal" size={13} />
        터미널
      </button>
      {offline && <span className="text-hash">연결 끊김</span>}
      {path && (
        <span className="flex items-center gap-1.5">
          <Icon name="sync" size={12} className="animate-spin" />
          {path.startsWith("/posts/") ? "글을" : "글 목록을"} 불러오는 중
        </span>
      )}
      <span className="ml-auto tabular-nums">{percent}%</span>
      <span>글 {postCount}개</span>
      <span>UTF-8</span>
      <span>{isCurrent("/", pathname) ? "TypeScript" : "Markdown"}</span>
    </footer>
  );
}
