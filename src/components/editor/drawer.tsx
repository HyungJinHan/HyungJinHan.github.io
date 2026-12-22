"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { Sheet } from "@/components/ui/sheet";
import { isCurrent, navigation } from "@/config/navigation";
import { useCurrentPath } from "@/hooks/use-navigation";
import { findPost } from "@/lib/posts/find";
import { cn } from "@/lib/utils";
import { ExplorerTree, useOpenFolders } from "./explorer";
import { useShell } from "./shell-context";
import { Timeline, type RecentUpdate } from "./timeline";

/** 읽던 글이 목록 아래쪽에 있으면 열자마자 보이게 한다 */
function showCurrentPost(box: HTMLDivElement | null) {
  const current = box?.querySelector<HTMLElement>('nav[aria-label="글"] [aria-current]');
  if (!box || !current) return;
  const bottom = current.getBoundingClientRect().bottom - box.getBoundingClientRect().top;
  if (bottom > box.clientHeight) box.scrollTop = bottom - box.clientHeight / 2;
}

export function Drawer({ recent }: { recent: RecentUpdate[] }) {
  const { panel, setPanel, folders } = useShell();
  const pathname = useCurrentPath();
  const { open, toggle, closeAll } = useOpenFolders(folders);
  const close = () => setPanel(null);
  return (
    <Sheet side="left" title="탐색기" open={panel === "drawer"} onOpenChange={(next) => setPanel(next ? "drawer" : null)}>
      <div ref={showCurrentPost} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div aria-hidden="true" className="px-4 pt-3.5 pb-2 text-sm text-text-dim">
          탐색기
        </div>
        <nav aria-label="메뉴">
          {navigation.map(({ icon, label, href }) => {
            const current = isCurrent(href, pathname);
            return (
              <Link
                key={href}
                href={href}
                onClick={close}
                aria-current={current ? "page" : undefined}
                className={cn("flex h-11 items-center gap-2 px-4 text-[15px]", current ? "bg-selected text-text-strong" : "active:bg-selected")}
              >
                <Icon name={icon} className="shrink-0 text-text-dim" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="sticky top-0 z-10 mt-2 flex h-11 items-center border-t bg-shell pl-4 text-[15px] font-bold">
          <span className="flex-1">posts</span>
          <button
            type="button"
            aria-label="폴더 모두 접기"
            onClick={closeAll}
            className="flex size-11 items-center justify-center text-text-dim active:text-text-strong"
          >
            <Icon name="collapse" size={18} />
          </button>
        </div>
        <nav aria-label="글">
          <ExplorerTree folders={folders} open={open} onToggle={toggle} onNavigate={close} />
        </nav>
      </div>
      <Timeline post={findPost(folders, pathname)?.post} recent={recent} defaultOpen={false} onNavigate={close} />
    </Sheet>
  );
}
