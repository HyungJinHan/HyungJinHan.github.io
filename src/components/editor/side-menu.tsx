"use client";

import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { Tip, TipArea } from "@/components/ui/tip";
import { cn } from "@/lib/utils";
import { CURRENT, SIDE_ITEM } from "./nav-style";

/** PC 의 왼쪽 아이콘 줄. foot 은 아래쪽에 붙는다 */
export const SideMenu = ({ foot, children }: { foot: ReactNode; children: ReactNode }) => (
  <TipArea>
    <div className="fixed top-title bottom-status left-0 z-20 hidden w-12 flex-col justify-between border-r bg-shell lg:flex">
      <div>{children}</div>
      <div className="pb-1.5">{foot}</div>
    </div>
  </TipArea>
);

type SideLinkProps = {
  icon: IconName;
  label: string;
  /** 화면을 읽어 주는 말. 없으면 label */
  description?: string;
  href: string;
  isCurrent?: boolean;
  children?: ReactNode;
};

export const SideLink = ({ icon, label, description = label, href, isCurrent, children }: SideLinkProps) => (
  <Tip label={label}>
    <a href={href} aria-label={description} aria-current={isCurrent ? "page" : undefined} className={cn(SIDE_ITEM, "relative", isCurrent && CURRENT)}>
      <Icon name={icon} size={22} />
      {children}
    </a>
  </Tip>
);

type SideButtonProps = { icon: IconName; label: string; className?: string; isOpen: boolean; onClick: () => void };

/** 왼쪽 칸에 보일 것을 고르는 버튼 */
export const SideButton = ({ icon, label, className, isOpen, onClick }: SideButtonProps) => (
  <Tip label={label}>
    <button type="button" aria-label={label} aria-pressed={isOpen} onClick={onClick} className={cn(SIDE_ITEM, className)}>
      <Icon name={icon} size={22} />
    </button>
  </Tip>
);
