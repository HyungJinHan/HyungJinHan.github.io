"use client";

import { Tabs } from "radix-ui";
import { useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { TabTrigger } from "@/components/ui/tab-trigger";
import { features } from "@/config/site";
import { useNearScreen } from "@/hooks/use-near-screen";
import { Comments } from "./comments";

type PanelTabsProps = { relatedCount: number; related: ReactNode };

/** 두 탭의 내용을 모두 HTML 에 두고 고른 것만 보인다. 검색 로봇이 관련된 글을 따라갈 수 있다 */
export function PanelTabs({ relatedCount, related }: PanelTabsProps) {
  const { t } = useTranslation();
  const panel = useRef<HTMLDivElement>(null);
  const near = useNearScreen(panel);
  const [commentCount, setCommentCount] = useState<number>();
  const { comments } = features;
  if (!relatedCount && !comments) return null;
  return (
    <Tabs.Root
      ref={panel}
      defaultValue={relatedCount > 0 ? "related" : "comments"}
      className="border-t bg-shell pb-3 lg:min-h-60"
    >
      <Tabs.List aria-label={t("글 아래 패널")} className="flex gap-6 border-b px-4 sm:px-6 lg:px-9">
        {relatedCount > 0 && <PanelTab value="related" label={t("관련된 글")} count={relatedCount} />}
        {comments && <PanelTab value="comments" label={t("댓글")} count={commentCount} />}
      </Tabs.List>
      <Tabs.Content forceMount value="related" className="pt-2.5 data-[state=inactive]:hidden">
        {related}
      </Tabs.Content>
      {comments && (
        <Tabs.Content
          forceMount
          value="comments"
          className="px-4 py-4 data-[state=inactive]:hidden sm:px-6 lg:px-9"
        >
          {near && <Comments settings={comments} onCount={setCommentCount} />}
        </Tabs.Content>
      )}
    </Tabs.Root>
  );
}

function PanelTab({ value, label, count }: { value: string; label: string; count?: number }) {
  return (
    <TabTrigger value={value} className="lg:h-9 lg:text-[13px]">
      {label}
      {count !== undefined && (
        <span className="min-w-[18px] rounded-full bg-selected px-[5px] text-[11px] leading-[18px] text-text group-data-[state=active]:bg-remote group-data-[state=active]:text-white">
          {count}
        </span>
      )}
    </TabTrigger>
  );
}
