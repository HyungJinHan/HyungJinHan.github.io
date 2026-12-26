"use client";

import { Tabs } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** 고른 탭 아래에 줄이 그어지는 VS Code 모양 탭 */
export function TabTrigger({ className, ...props }: ComponentProps<typeof Tabs.Trigger>) {
  return (
    <Tabs.Trigger
      // Radix 가 누를 때 focus() 를 직접 불러 브라우저가 키보드로 옮긴 것으로 본다. 눌러서 고른 탭에는 배경을 칠하지 않는다
      onPointerDown={({ currentTarget }) => currentTarget.setAttribute("data-pressed", "")}
      onBlur={({ currentTarget }) => currentTarget.removeAttribute("data-pressed")}
      className={cn(
        "group relative flex h-[46px] items-center gap-2 border-b-2 border-transparent text-[15px] text-text-dim after:absolute after:-inset-x-2.5 after:inset-y-0 transition-colors outline-none hover:text-text-strong not-data-pressed:focus-visible:bg-hover data-[state=active]:border-accent data-[state=active]:text-text-strong",
        className,
      )}
      {...props}
    />
  );
}
