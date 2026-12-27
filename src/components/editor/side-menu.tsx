"use client";

import type { ElementType, ReactNode } from "react";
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
  /** 화면을 새로 불러오지 않는 링크를 쓸 때 준다 */
  as?: ElementType;
  icon: IconName;
  label: string;
  /** 화면을 읽어 주는 말. 없으면 label */
  description?: string;
  href: string;
  isCurrent?: boolean;
  children?: ReactNode;
};

export const SideLink = ({ as: Anchor = "a", icon, label, description = label, href, isCurrent, children }: SideLinkProps) => (
  <Tip label={label}>
    <Anchor href={href} aria-label={description} aria-current={isCurrent ? "page" : undefined} className={cn(SIDE_ITEM, "relative", isCurrent && CURRENT)}>
      <Icon name={icon} size={22} />
      {children}
    </Anchor>
  </Tip>
);
