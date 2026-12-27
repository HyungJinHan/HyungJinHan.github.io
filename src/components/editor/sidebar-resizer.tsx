"use client";

import type { PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { ResizeHandle } from "@/components/ui/resize-handle";
import { useSetting } from "@/hooks/use-root-data";
import { resizeSidebar, useSidebarWidth } from "@/hooks/use-sidebar-width";
import { SIDEBAR_WIDTH } from "@/lib/preferences";
import { cn } from "@/lib/utils";

/** 왼쪽 아이콘 줄의 너비 */
const MENU = 48;
/** 이보다 좁게 끌면 접는다 */
const CLOSE_BELOW = 120;

/** PC 의 왼쪽 칸과 본문 사이의 선. 끌면 모든 화면의 왼쪽 칸이 함께 바뀌고, 접혀 있어도 끌면 열린다 */
export function SidebarResizer({ isAlwaysOpen = false }: { /** 접지 않는 칸 */ isAlwaysOpen?: boolean }) {
  const { t } = useTranslation();
  const width = useSidebarWidth();
  const [explorer, setExplorer] = useSetting("explorer", "open");
  const isOpen = isAlwaysOpen || explorer === "open";

  const drag = ({ clientX }: PointerEvent) => {
    const wanted = clientX - MENU;
    if (!isAlwaysOpen) setExplorer(wanted < CLOSE_BELOW ? "closed" : "open");
    if (wanted >= CLOSE_BELOW) resizeSidebar(wanted);
  };

  return (
    <div className={cn("fixed top-title bottom-status z-20 hidden lg:block", isAlwaysOpen ? "left-[calc(48px+var(--spacing-sidebar))]" : "left-side")}>
      <ResizeHandle
        of="width"
        label={t("왼쪽 칸 너비")}
        value={isOpen ? width : 0}
        // 접었을 때는 맨 윗줄이나 왼쪽 메뉴의 버튼으로 연다
        isFocusable={isOpen}
        onDrag={drag}
        onStep={(step) => resizeSidebar(width + step)}
        onDoubleClick={() => resizeSidebar(SIDEBAR_WIDTH.first)}
        className="inset-y-0 -left-1"
      />
    </div>
  );
}
