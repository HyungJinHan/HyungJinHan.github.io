"use client";

import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { Menu } from "@/components/ui/menu";
import { SiteIcon } from "@/components/ui/site-icon";
import { site } from "@/config/site";
import { accountName } from "@/lib/sites";
import { cn } from "@/lib/utils";

const LINKS = [
  ...site.links.map(({ name, url, icon }) => ({ icon: <SiteIcon icon={icon} size={18} />, name, detail: accountName(url), href: url })),
  { icon: <Icon name="rss" />, name: "RSS", detail: "feed.xml", href: "/feed.xml" },
];

type ProfileMenuProps = { side: "right" | "bottom"; className: string; imageClass: string };

export function ProfileMenu({ side, className, imageClass }: ProfileMenuProps) {
  return (
    <Menu label="프로필과 사이트 링크" tip="프로필과 링크" side={side} className={className} icon={<Avatar className={cn("ring-1 ring-field-line dark:ring-0", imageClass)} />}>
      <div className="mb-1.5 flex items-center gap-3 border-b px-2.5 pt-2 pb-3">
        <Avatar className="size-11 border border-field-line" />
        <div className="text-[15px] lg:text-xs">
          <div className="text-[17px] font-bold text-text-strong lg:text-sm">{site.author}</div>
          <div className="text-text-dim">{site.title}</div>
        </div>
      </div>
      {LINKS.map(({ icon, name, detail, href }) => (
        <a
          key={href}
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
      ))}
    </Menu>
  );
}
