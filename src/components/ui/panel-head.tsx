import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** 아래쪽 창 머리의 단추. 터미널과 진행 상황이 함께 쓴다 */
export const PANEL_BUTTON = "rounded p-1.5 transition-colors hover:bg-hover hover:text-text-strong";

type PanelHeadProps = { title: ReactNode; /** 접었으면 탭이 본문과 이어지지 않는다 */ isOpen: boolean; children: ReactNode };

/** 아래쪽 창의 머리. 고른 탭은 본문과 같은 색이라 이어져 보인다 */
export const PanelHead = ({ title, isOpen, children }: PanelHeadProps) => (
  <div className="flex h-[34px] shrink-0 items-center bg-shell pr-3.5 text-xs text-text-dim">
    <h2 className={cn("flex h-full items-center px-5", isOpen && "bg-editor text-text-strong")}>{title}</h2>
    {children}
  </div>
);
