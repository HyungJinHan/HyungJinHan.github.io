"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Sheet } from "@/components/ui/sheet";
import { isCurrent, navigation, templateMenu } from "@/config/navigation";
import { useCurrentPath } from "@/hooks/use-navigation";
import { findPost } from "@/lib/posts/find";
import { cn } from "@/lib/utils";
import { ExplorerTree, useExplorer } from "./explorer";
import { TemplateTitle } from "./settings-menu";
import { useShell } from "./shell-context";
import { Timeline, type RecentUpdate } from "./timeline";

/** 읽던 글이 목록 아래쪽에 있으면 열자마자 보이게 한다 */
function showCurrentPost(box: HTMLDivElement | null) {
  const current = box?.querySelector<HTMLElement>("[data-posts] [aria-current]");
  if (!box || !current) return;
  const bottom = current.getBoundingClientRect().bottom - box.getBoundingClientRect().top;
  if (bottom > box.clientHeight) box.scrollTop = bottom - box.clientHeight / 2;
}

export function Drawer({ recent, version }: { recent: RecentUpdate[]; version: string }) {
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
        <nav aria-label={t("메뉴")}>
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
                {t(label)}
              </Link>
            );
          })}
        </nav>
        <div className="sticky top-0 z-10 mt-2 flex h-11 items-center border-t bg-shell pl-4 text-[15px] font-bold">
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
      {templateMenu.length > 0 && (
        <nav aria-label={t("템플릿")} className="shrink-0 border-t">
          <div className="px-1.5">
            <TemplateTitle version={version} />
          </div>
          <div className="flex divide-x">
            {templateMenu.map(({ icon, label, href }) => (
              <Link
                key={href}
                href={href}
                onClick={close}
                aria-current={isCurrent(href, pathname) ? "page" : undefined}
                className="flex h-[50px] flex-1 items-center justify-center gap-2 text-[15px] active:bg-selected aria-[current]:text-text-strong"
              >
                <Icon name={icon} className="shrink-0 text-text-dim" />
                {t(label)}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </Sheet>
  );
}
