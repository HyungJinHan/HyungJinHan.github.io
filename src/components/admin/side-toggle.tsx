"use client";

import type { ReactNode } from "react";
import { CURRENT } from "@/components/editor/nav-style";
import { SideButton } from "@/components/editor/side-menu";
import type { IconName } from "@/components/icons";
import { setAdminSide, useAdminSide, type AdminSide } from "@/hooks/use-admin-side";
import { useSetting } from "@/hooks/use-root-data";

type SideToggleProps = {
  side: AdminSide;
  icon: IconName;
  label: string;
  /** 화면을 읽어 주는 말. 없으면 label */
  description?: string;
  children?: ReactNode;
};

/** 글 관리의 왼쪽 칸에 보일 것을 고른다. 접혀 있으면 펴고, 열려 있는 것을 다시 누르면 접는다. 열린 화면은 그대로 둔다 */
export function SideToggle({ side, ...props }: SideToggleProps) {
  const { side: shown } = useAdminSide();
  const [explorer, setExplorer] = useSetting("explorer", "open");
  const isOpen = explorer === "open" && shown === side;
  const toggle = () => {
    setExplorer(isOpen ? "closed" : "open");
    setAdminSide(side);
  };
  return <SideButton {...props} isOpen={isOpen} onClick={toggle} className={isOpen ? CURRENT : undefined} />;
}
