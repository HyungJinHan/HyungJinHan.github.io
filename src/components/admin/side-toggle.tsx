"use client";

import { CURRENT } from "@/components/editor/nav-style";
import { SideButton } from "@/components/editor/side-menu";
import type { IconName } from "@/components/icons";
import { setAdminSide, useAdminSide, type AdminSide } from "@/hooks/use-admin-side";
import { useSetting } from "@/hooks/use-root-data";

type SideToggleProps = {
  side: AdminSide;
  icon: IconName;
  label: string;
  /** 왼쪽 칸이 따로 있는 화면에서 준다. 이 칸이 있는 화면으로 간다 */
  leaveTo?: string;
};

/** 글 관리의 왼쪽 칸에 보일 것을 고른다. 접혀 있으면 펴고, 열려 있는 것을 다시 누르면 접는다 */
export function SideToggle({ side, icon, label, leaveTo }: SideToggleProps) {
  const { side: shown } = useAdminSide();
  const [explorer, setExplorer] = useSetting("explorer", "open");
  const isOpen = !leaveTo && explorer === "open" && shown === side;
  const toggle = () => {
    setExplorer(isOpen ? "closed" : "open");
    setAdminSide(side);
    if (leaveTo) location.hash = leaveTo;
  };
  return <SideButton icon={icon} label={label} isOpen={isOpen} onClick={toggle} className={isOpen ? CURRENT : undefined} />;
}
