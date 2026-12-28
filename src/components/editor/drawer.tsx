"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Sheet } from "@/components/ui/sheet";
import { useCurrentPath } from "@/hooks/use-navigation";
import { findPost } from "@/lib/posts/find";
import { ExplorerTree, useExplorer } from "./explorer";
import { useShell } from "./shell-context";
import { Timeline, type RecentUpdate } from "./timeline";

/** 읽던 글이 목록 아래쪽에 있으면 열자마자 보이게 한다 */
function showCurrentPost(box: HTMLDivElement | null) {
  const current = box?.querySelector<HTMLElement>("[data-posts] [aria-current]");
  if (!box || !current) return;
  const bottom = current.getBoundingClientRect().bottom - box.getBoundingClientRect().top;
  if (bottom > box.clientHeight) box.scrollTop = bottom - box.clientHeight / 2;
}

export function Drawer({ recent }: { recent: RecentUpdate[] }) {
  const { t } = useTranslation();
  const { panel, setPanel, folders } = useShell();
  const pathname = useCurrentPath();
  const { open, toggle, closeAll } = useExplorer(folders);
  const close = () => setPanel(null);
  return (
    <Sheet title={t("탐색기")} open={panel === "drawer"} onOpenChange={(next) => setPanel(next ? "drawer" : null)}>
      <div ref={showCurrentPost} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div aria-hidden="true" className="px-4 pt-3.5 pb-2 text-sm text-text-dim">
          {t("탐색기")}
        </div>
        <div className="sticky top-0 z-10 flex h-11 items-center bg-shell pl-4 text-[15px] font-bold">
          <span className="flex-1">posts</span>
          <button
            type="button"
            aria-label={t("폴더 모두 접기")}
            onClick={closeAll}
            className="flex size-11 items-center justify-center text-text-dim active:text-text-strong"
          >
            <Icon name="collapse" size={18} />
          </button>
        </div>
        <nav data-posts aria-label={t("글")}>
          <ExplorerTree folders={folders} open={open} onToggle={toggle} onNavigate={close} />
        </nav>
      </div>
      <Timeline post={findPost(folders, pathname)?.post} recent={recent} defaultOpen={false} onNavigate={close} />
    </Sheet>
  );
}
