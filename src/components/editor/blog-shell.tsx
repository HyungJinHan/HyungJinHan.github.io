import type { ReactNode } from "react";
import { SearchPanel } from "@/components/search/search-panel";
import { LoadingArea } from "@/components/state/loading-area";
import { OfflineToast } from "@/components/state/offline-toast";
import { UpdateToast } from "@/components/state/update-toast";
import { TerminalDock } from "@/components/terminal/terminal-dock";
import { absoluteUrl, site } from "@/config/site";
import { getOwner } from "@/lib/about";
import { getPosts } from "@/lib/posts";
import { getExplorer, getRecentUpdates } from "@/lib/posts/explorer";
import { getPopularTags } from "@/lib/posts/related";
import { ActivityBar } from "./activity-bar";
import { BottomNav } from "./bottom-nav";
import { Drawer } from "./drawer";
import { ShellProvider } from "./shell-context";
import { Sidebar } from "./sidebar";
import { StatusBar } from "./status-bar";
import { TitleBar } from "./title-bar";

/** 방문자가 보는 화면의 뼈대. 광고처럼 남이 만든 스크립트는 여기에만 두고 글 관리 화면에는 싣지 않는다 */
export function BlogShell({ children }: { children: ReactNode }) {
  const recent = getRecentUpdates();
  const popularTags = getPopularTags().map(({ name }) => name);
  return (
    <ShellProvider folders={getExplorer()} popularTags={popularTags}>
      <script
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsenseClient}`}
        crossOrigin="anonymous"
      />
      <link rel="alternate" type="application/atom+xml" title={site.title} href={absoluteUrl("/feed.xml")} />
      <TitleBar />
      <ActivityBar />
      <Sidebar recent={recent} />
      <div className="px-safe pb-nav transition-[padding] duration-200 lg:pt-title lg:pb-dock lg:pl-[calc(3rem+var(--spacing-sidebar))] lg:explorer-closed:pl-12">
        <LoadingArea>{children}</LoadingArea>
      </div>
      <StatusBar postCount={getPosts().length} />
      <TerminalDock owner={getOwner()} />
      <BottomNav />
      <SearchPanel />
      <OfflineToast />
      <UpdateToast />
      <Drawer recent={recent} />
    </ShellProvider>
  );
}
