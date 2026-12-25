"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useCurrentPath } from "@/hooks/use-navigation";
import { findPost } from "@/lib/posts/find";
import { ExplorerTree, useExplorer } from "./explorer";
import { useShell } from "./shell-context";
import { Timeline, type RecentUpdate } from "./timeline";

export function Sidebar({ recent }: { recent: RecentUpdate[] }) {
  const { t } = useTranslation();
  const { folders } = useShell();
  const { open, toggle, closeAll } = useExplorer(folders);
  const post = findPost(folders, useCurrentPath())?.post;
  return (
    <aside
      aria-label={t("글 탐색기")}
      className="fixed top-title bottom-status left-12 z-10 hidden w-sidebar overflow-hidden border-r bg-shell transition-[width,visibility] duration-200 explorer-closed:invisible explorer-closed:w-0 explorer-closed:border-r-0 lg:block"
    >
      <div className="flex h-full w-sidebar flex-col">
        <div className="flex h-9 shrink-0 items-center pr-1.5 pl-4 text-[13px] text-text-dim">
          <span className="flex-1">{t("글 탐색기")}</span>
          <button
            type="button"
            aria-label={t("폴더 모두 접기")}
            title={t("폴더 모두 접기")}
            onClick={closeAll}
            className="flex size-7 items-center justify-center rounded transition-colors hover:text-text-strong"
          >
            <Icon name="collapse" size={16} />
          </button>
        </div>
        <nav aria-label={t("글")} className="hover-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-2">
          <ExplorerTree folders={folders} open={open} onToggle={toggle} />
        </nav>
        <Timeline post={post} recent={recent} defaultOpen />
      </div>
    </aside>
  );
}
