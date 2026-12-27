import type { ReactNode } from "react";
import { Icon } from "@/components/icons";

/** 메뉴에서 새 창으로 여는 한 줄 */
export const MenuLink = ({ icon, name, detail, href }: { icon: ReactNode; name: string; detail: string; href: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="flex h-12 items-center gap-3 rounded px-2.5 text-base transition-colors hover:bg-hover active:bg-selected lg:h-[34px] lg:text-[13px]"
  >
    {icon}
    <span>{name}</span>
    <span className="flex-1 truncate text-[15px] text-text-dim lg:text-xs">{detail}</span>
    <Icon name="external" size={13} className="shrink-0 text-text-dim" />
  </a>
);
