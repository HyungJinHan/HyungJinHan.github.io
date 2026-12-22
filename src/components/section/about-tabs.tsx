"use client";

import { Tabs } from "radix-ui";
import { TabTrigger } from "@/components/ui/tab-trigger";

type AboutTabsProps = { tabs: { name: string; html: string }[] };

/** 모든 탭의 내용을 HTML 에 두고 고른 것만 보인다 */
export function AboutTabs({ tabs }: AboutTabsProps) {
  return (
    <Tabs.Root defaultValue={tabs[0].name}>
      <Tabs.List aria-label="소개" className="mb-[18px] flex gap-6 border-b lg:mb-[22px]">
        {tabs.map(({ name }) => (
          <TabTrigger key={name} value={name} className="-mb-px lg:h-[38px] lg:text-sm">
            {name}
          </TabTrigger>
        ))}
      </Tabs.List>
      {tabs.map(({ name, html }) => (
        <Tabs.Content key={name} forceMount value={name} className="outline-none data-[state=inactive]:hidden">
          <div className="post-content about-content" dangerouslySetInnerHTML={{ __html: html }} />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
