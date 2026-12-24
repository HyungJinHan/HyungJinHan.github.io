"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { Menu } from "@/components/ui/menu";
import { MenuProfile } from "@/components/ui/menu-profile";
import { SiteIcon } from "@/components/ui/site-icon";
import { withBase } from "@/config/base-path";
import { site } from "@/config/site";
import { accountName } from "@/lib/sites";
import { cn } from "@/lib/utils";

const LINKS = [
  ...site.links.map(({ name, url, icon }) => ({ icon: <SiteIcon icon={icon} size={18} />, name, detail: accountName(url), href: url })),
  { icon: <Icon name="rss" />, name: "RSS", detail: "feed.xml", href: withBase("/feed.xml") },
];

type ProfileMenuProps = { side: "right" | "bottom"; className: string; imageClass: string };

export function ProfileMenu({ side, className, imageClass }: ProfileMenuProps) {
  const { t } = useTranslation();
  return (
    <Menu label={t("프로필과 사이트 링크")} tip={t("프로필과 링크")} side={side} className={className} icon={<Avatar className={cn("ring-1 ring-field-line dark:ring-0", imageClass)} />}>
      <MenuProfile name={site.author} detail={site.title} />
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
