"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { PageIcon } from "@/components/state/page-icon";
import { useCurrentPath } from "@/hooks/use-navigation";
import { closeTab, openTab, restorePosition, returnToTab, useTabs } from "@/hooks/use-tabs";
import { describePage, findPost } from "@/lib/posts/find";
import { isPostPath } from "@/lib/posts/translation";
import { isSameTab, nextOf, withTab } from "@/lib/tabs";
import { cn } from "@/lib/utils";
import { useShell } from "./shell-context";
import { FileTab, TAB, TabBar } from "./tab-bar";

type OpenTabsProps = { title: ReactNode; icon: ReactNode; isHome?: boolean; hasProblem?: boolean; isLoading?: boolean };

const CLOSE = "shrink-0 rounded transition-colors hover:bg-hover";
/** 화면이 바뀌면 탭 줄도 새로 그려지므로 옆으로 밀어 둔 자리를 기억한다 */
let scrolled = 0;

/** 홈과 열어 본 화면들. 탭을 누르면 보던 자리로 돌아간다 */
export function OpenTabs({ title, icon, isHome, hasProblem, isLoading }: OpenTabsProps) {
  const { t } = useTranslation();
  const bar = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const pending = useCurrentPath();
  const path = isLoading ? pending : pathname;
  const stored = useTabs();
  const tabs = isHome ? stored : withTab(stored, { path });
  const text = typeof title === "string" ? title : undefined;
  const isKept = !isHome && !hasProblem && !isLoading;

  useEffect(() => {
    if (isKept) openTab({ path, title: text });
  }, [isKept, path, text]);

  useLayoutEffect(() => {
    if (!isLoading) restorePosition(path);
  }, [isLoading, path]);

  useLayoutEffect(() => {
    const box = bar.current;
    const active = box?.querySelector<HTMLElement>("[data-active]");
    if (!box || !active) return;
    const end = active.offsetLeft + active.offsetWidth - box.clientWidth;
    box.scrollLeft = Math.min(Math.max(scrolled, end), active.offsetLeft);
  }, [path, tabs.length]);

  const home = <Icon name="home" size={14} />;
  return (
    <TabBar className="sticky top-title z-10">
      <div ref={bar} onScroll={(event) => (scrolled = event.currentTarget.scrollLeft)} className="relative flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
        {isHome ? (
          <FileTab data-active="" icon={home} title={title} className={cn("shrink-0 px-3", hasProblem && "text-hash")} />
        ) : (
          <Link href="/" scroll={false} onNavigate={returnToTab} className={cn(TAB, "shrink-0 border-t-transparent px-3 text-text-dim transition-colors hover:text-text-strong")}>
            {home}
            {t("홈")}
          </Link>
        )}
        {tabs.map((tab) =>
          !isHome && isSameTab(tab.path, path) ? (
            <FileTab key={tab.path} data-active="" icon={icon} title={title} className={cn("shrink-0 px-3", hasProblem && "text-hash")}>
              {hasProblem && <span className="text-xs">1</span>}
              <Link
                href={nextOf(tabs, path)}
                scroll={false}
                onNavigate={() => {
                  returnToTab();
                  closeTab(path);
                }}
                aria-label={t("탭 닫기")}
                title={t("탭 닫기")}
                className={CLOSE}
              >
                <Icon name="close" size={14} />
              </Link>
            </FileTab>
          ) : (
            <OtherTab key={tab.path} {...tab} />
          ),
        )}
      </div>
    </TabBar>
  );
}

function OtherTab({ path, title }: { path: string; title?: string }) {
  const { t } = useTranslation();
  const { folders } = useShell();
  const page = describePage(path, folders);
  const name = (isPostPath(path) && !findPost(folders, path) && title) || page.title;
  return (
    <div title={name} className={cn(TAB, "group shrink-0 border-t-transparent px-3 text-text-dim transition-colors hover:text-text-strong")}>
      <Link href={path} prefetch={false} scroll={false} onNavigate={returnToTab} className="flex h-full min-w-0 items-center gap-2">
        <PageIcon name={page.icon} />
        <span className="truncate">{name}</span>
      </Link>
      <button type="button" aria-label={t("{{name}} 탭 닫기", { name })} title={t("탭 닫기")} onClick={() => closeTab(path)} className={CLOSE}>
        <Icon name="close" size={14} />
      </button>
    </div>
  );
}
