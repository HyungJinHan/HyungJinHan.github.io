"use client";

import { Tabs } from "radix-ui";
import { useRef, useState, type ReactNode } from "react";
import { useNearScreen } from "@/hooks/use-near-screen";
import { Comments } from "./comments";

type PanelTabsProps = { relatedCount: number; related: ReactNode };

/** 두 탭의 내용을 모두 HTML 에 두고 고른 것만 보인다. 검색 로봇이 관련된 글을 따라갈 수 있다 */
export function PanelTabs({ relatedCount, related }: PanelTabsProps) {
  const panel = useRef<HTMLDivElement>(null);
  const near = useNearScreen(panel);
  const [commentCount, setCommentCount] = useState<number>();
  return (
    <Tabs.Root
      ref={panel}
      defaultValue={relatedCount > 0 ? "related" : "comments"}
      className="border-t bg-shell pb-3 lg:min-h-60"
    >
      <Tabs.List aria-label="글 아래 패널" className="flex gap-6 border-b px-4 sm:px-6 lg:px-9">
        {relatedCount > 0 && <PanelTab value="related" label="관련된 글" count={relatedCount} />}
        <PanelTab value="comments" label="댓글" count={commentCount} />
      </Tabs.List>
      <Tabs.Content forceMount value="related" className="pt-2.5 data-[state=inactive]:hidden">
        {related}
      </Tabs.Content>
      <Tabs.Content
        forceMount
        value="comments"
        className="px-4 py-4 data-[state=inactive]:hidden sm:px-6 lg:px-9"
      >
        {near && <Comments onCount={setCommentCount} />}
      </Tabs.Content>
    </Tabs.Root>
  );
}

function PanelTab({ value, label, count }: { value: string; label: string; count?: number }) {
  return (
    <Tabs.Trigger
      value={value}
      className="group flex h-[46px] items-center gap-2 border-b-2 border-transparent text-[15px] text-text-dim transition-colors outline-none hover:text-text-strong focus-visible:bg-hover data-[state=active]:border-accent data-[state=active]:text-text-strong lg:h-9 lg:text-[13px]"
    >
      {label}
      {count !== undefined && (
        <span className="min-w-[18px] rounded-full bg-selected px-[5px] text-[11px] leading-[18px] text-text group-data-[state=active]:bg-remote group-data-[state=active]:text-white">
          {count}
        </span>
      )}
    </Tabs.Trigger>
  );
}
