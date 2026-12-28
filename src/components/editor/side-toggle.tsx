"use client";

import type { IconName } from "@/components/icons";
import { useSetting } from "@/hooks/use-root-data";
import { CURRENT } from "./nav-style";
import { useShell, type Side } from "./shell-context";
import { SideButton } from "./side-menu";

/** 왼쪽 칸에 보일 것을 고른다. 접혀 있으면 펴고, 열려 있는 것을 다시 누르면 접는다 */
export function SideToggle({ side, icon, label }: { side: Side; icon: IconName; label: string }) {
  const shell = useShell();
  const [explorer, setExplorer] = useSetting("explorer", "open");
  const isOpen = explorer === "open" && shell.side === side;
  const toggle = () => {
    setExplorer(isOpen ? "closed" : "open");
    shell.setSide(side);
  };
  return <SideButton icon={icon} label={label} isOpen={isOpen} onClick={toggle} className={isOpen ? CURRENT : undefined} />;
}
