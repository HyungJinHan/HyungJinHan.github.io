"use client";

import { Tooltip } from "radix-ui";
import type { ReactNode } from "react";

export const TipArea = ({ children }: { children: ReactNode }) => (
  <Tooltip.Provider delayDuration={250} skipDelayDuration={200}>
    {children}
  </Tooltip.Provider>
);

/** 아이콘 버튼 오른쪽에 이름을 보이는 말풍선. 이름은 버튼의 aria-label 로 이미 읽히므로 화면 낭독기에는 다시 알리지 않는다 */
export const Tip = ({ label, children }: { label: string; children: ReactNode }) => (
  <Tooltip.Root disableHoverableContent>
    <Tooltip.Trigger
      asChild
      aria-describedby={undefined}
      // 메뉴를 마우스로 닫고 초점이 돌아왔을 때는 띄우지 않는다
      onFocus={(event) => !event.currentTarget.matches(":focus-visible") && event.preventDefault()}
    >
      {children}
    </Tooltip.Trigger>
    <Tooltip.Portal>
      <Tooltip.Content
        side="right"
        sideOffset={1}
        className="z-50 animate-fade-in rounded-md border border-field-line bg-widget px-2.5 py-[5px] text-[13px] leading-[18px] text-text-strong shadow-[0_2px_10px_rgb(0_0_0/.25)] select-none"
      >
        {label}
        <Tooltip.Arrow asChild width={8} height={5}>
          <span className="block size-2 -translate-y-[5px] rotate-45 border-r border-b border-field-line bg-widget" />
        </Tooltip.Arrow>
      </Tooltip.Content>
    </Tooltip.Portal>
  </Tooltip.Root>
);
