import type { ReactNode } from "react";
import { AdNotice } from "@/components/ad-notice/ad-notice";
import { SearchPanel } from "@/components/search/search-panel";
import { LoadingArea } from "@/components/state/loading-area";
import { OfflineToast } from "@/components/state/offline-toast";
import { UpdateToast } from "@/components/state/update-toast";
import { PostCount } from "@/components/terminal/command-line";
import { TerminalDock } from "@/components/terminal/terminal-dock";
import { absoluteUrl, features, site } from "@/config/site";
import { getOwner } from "@/lib/about";
import { adScript } from "@/lib/ad-notice";
import { getPosts } from "@/lib/posts";
import { getExplorer, getRecentUpdates } from "@/lib/posts/explorer";
import { getPopularTags } from "@/lib/posts/related";
import { RELEASES } from "@/lib/releases";
import { ActivityBar } from "./activity-bar";
import { BottomNav } from "./bottom-nav";
import { Drawer } from "./drawer";
import { ShellProvider } from "./shell-context";
import { Sidebar } from "./sidebar";
import { SidebarResizer } from "./sidebar-resizer";
import { StatusBar } from "./status-bar";
import { TitleBar } from "./title-bar";

/** 방문자가 보는 화면의 뼈대. 광고처럼 남이 만든 스크립트는 여기에만 두고 글 관리 화면에는 싣지 않는다 */
export function BlogShell({ children }: { children: ReactNode }) {
  const recent = getRecentUpdates();
  const postCount = getPosts().length;
  const popularTags = getPopularTags().map(({ name }) => name);
  return (
    <PostCount value={postCount}>
      <ShellProvider folders={getExplorer()} popularTags={popularTags}>
        {features.adsenseClient && (
          <script
            async
            src={adScript(features.adsenseClient)}
            crossOrigin="anonymous"
          />
        )}
        <link rel="alternate" type="application/atom+xml" title={site.title} href={absoluteUrl("/feed.xml")} />
        <TitleBar />
        <ActivityBar version={RELEASES[0].version} />
        <Sidebar recent={recent} />
        <SidebarResizer />
        <div className="px-safe pb-nav transition-[padding] duration-200 lg:pt-title lg:pb-dock lg:pl-side">
          <LoadingArea>{children}</LoadingArea>
        </div>
        <StatusBar postCount={postCount} />
        <TerminalDock owner={getOwner()} />
        <BottomNav />
        <SearchPanel />
        <OfflineToast />
        <UpdateToast />
        <AdNotice client={features.adBlockNotice ? features.adsenseClient : ""} />
        <Drawer recent={recent} version={RELEASES[0].version} />
      </ShellProvider>
    </PostCount>
  );
}
