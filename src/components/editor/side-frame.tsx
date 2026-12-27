"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SideFrameProps = {
  title: string;
  className?: string;
  inert?: boolean;
  /** 제목 오른쪽의 버튼 */
  tools?: ReactNode;
  /** 목록 위에 붙어 있는 것 */
  head?: ReactNode;
  /** 목록 아래에 붙어 있는 것 */
  foot?: ReactNode;
  children: ReactNode;
};

/** 방문자 화면에서 왼쪽 칸의 자리 */
export const SIDE_PLACE = "fixed top-title bottom-status left-12 z-10";

/** PC 의 왼쪽 칸. 창 버튼 옆의 버튼으로 접고 편다 */
export const SideFrame = ({ title, className, inert, tools, head, foot, children }: SideFrameProps) => (
  <aside
    aria-label={title}
    inert={inert}
    className={cn(
      "hidden w-sidebar overflow-hidden border-r bg-shell transition-[width,visibility] duration-200 explorer-closed:invisible explorer-closed:w-0 explorer-closed:border-r-0 lg:block",
      className,
    )}
  >
    <div className="flex h-full w-sidebar flex-col">
      <div className="flex h-9 shrink-0 items-center pr-1.5 pl-4 text-[13px] text-text-dim">
        <span className="flex-1">{title}</span>
        {tools}
      </div>
      {head}
      <div className="hover-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-2">{children}</div>
      {foot}
    </div>
  </aside>
);
