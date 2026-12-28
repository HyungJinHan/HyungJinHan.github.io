"use client";

import Link from "next/link";
import { Popover } from "radix-ui";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { Menu } from "@/components/ui/menu";
import { MenuLink } from "@/components/ui/menu-link";
import { MenuProfile } from "@/components/ui/menu-profile";
import { SiteIcon } from "@/components/ui/site-icon";
import { site } from "@/config/site";
import { accountName } from "@/lib/sites";
import { cn } from "@/lib/utils";
import { MENU_ITEM } from "./nav-style";

type ProfileMenuProps = { side: "right" | "bottom"; className: string; imageClass: string };

export function ProfileMenu({ side, className, imageClass }: ProfileMenuProps) {
  const { t } = useTranslation();
  return (
    <Menu label={t("프로필과 사이트 링크")} tip={t("프로필과 링크")} side={side} className={className} icon={<Avatar className={cn("ring-1 ring-field-line dark:ring-0", imageClass)} />}>
      <MenuProfile name={site.author} detail={site.title} />
      <Popover.Close asChild>
        <Link href="/about/" className={MENU_ITEM}>
          <Icon name="info" />
          {t("정보")}
        </Link>
      </Popover.Close>
      {site.links.length > 0 && <div className="mx-2.5 my-1 border-t" />}
      {site.links.map(({ name, url, icon }) => (
        <MenuLink key={url} icon={<SiteIcon icon={icon} size={18} />} name={name} detail={accountName(url)} href={url} />
      ))}
    </Menu>
  );
}
