"use client";

import { useCurrentPath } from "@/hooks/use-navigation";
import { findPost } from "@/lib/posts/find";
import { ExplorerTree, useExplorer } from "./explorer";
import { ExplorerFrame } from "./explorer-frame";
import { useShell } from "./shell-context";
import { Timeline, type RecentUpdate } from "./timeline";

export function Sidebar({ recent }: { recent: RecentUpdate[] }) {
  const { folders } = useShell();
  const { open, toggle, closeAll } = useExplorer(folders);
  const post = findPost(folders, useCurrentPath())?.post;
  return (
    <ExplorerFrame className="fixed top-title bottom-status left-12 z-10" onCloseAll={closeAll} foot={<Timeline post={post} recent={recent} defaultOpen />}>
      <ExplorerTree folders={folders} open={open} onToggle={toggle} />
    </ExplorerFrame>
  );
}
