"use client";

import { Activity, type ReactNode } from "react";
import { SideSearch } from "@/components/search/side-search";
import { useCurrentPath } from "@/hooks/use-navigation";
import { findPost } from "@/lib/posts/find";
import { ExplorerTree, useExplorer } from "./explorer";
import { ExplorerFrame } from "./explorer-frame";
import { Outline } from "./outline";
import { useShell, type Side } from "./shell-context";
import { SideArchive } from "./side-archive";
import { SideCategories } from "./side-categories";
import { SIDE_PLACE } from "./side-frame";
import { SideTags } from "./side-tags";
import { Timeline, type RecentUpdate } from "./timeline";

/** PC 의 왼쪽 칸. 다른 것을 골라도 펼친 폴더와 찾던 말은 그대로 둔다 */
export function Sidebar({ recent }: { recent: RecentUpdate[] }) {
  const { side } = useShell();
  const views: Record<Side, ReactNode> = {
    files: <Files recent={recent} />,
    search: <SideSearch />,
    category: <SideCategories />,
    tag: <SideTags />,
    archive: <SideArchive />,
  };
  return Object.entries(views).map(([name, view]) => (
    <Activity key={name} mode={name === side ? "visible" : "hidden"}>
      {view}
    </Activity>
  ));
}

function Files({ recent }: { recent: RecentUpdate[] }) {
  const { folders } = useShell();
  const { open, toggle, closeAll } = useExplorer(folders);
  const post = findPost(folders, useCurrentPath())?.post;
  const foot = (
    <>
      <Outline />
      <Timeline post={post} recent={recent} defaultOpen />
    </>
  );
  return (
    <ExplorerFrame className={SIDE_PLACE} onCloseAll={closeAll} foot={foot}>
      <ExplorerTree folders={folders} open={open} onToggle={toggle} />
    </ExplorerFrame>
  );
}
