"use client";

import Link from "next/link";
import { Popover } from "radix-ui";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useCurrentPath } from "@/hooks/use-navigation";
import { isCurrent, navigation, templateMenu } from "@/config/navigation";
import { ExplorerToggle } from "./explorer-toggle";
import { MENU_ITEM, SIDE_ITEM } from "./nav-style";
import { ProfileMenu } from "./profile-menu";
import { SettingsMenu } from "./settings-menu";
import { SideLink, SideMenu } from "./side-menu";

export function ActivityBar({ version }: { version: string }) {
  const { t } = useTranslation();
  const pathname = useCurrentPath();
  return (
    <SideMenu
      foot={
        <>
          <ProfileMenu side="right" className={SIDE_ITEM} imageClass="size-[18px]" />
          <SettingsMenu className={SIDE_ITEM} version={version}>
            {templateMenu.length > 0 &&
              templateMenu.map(({ icon, label, href }) => (
                <Popover.Close key={href} asChild>
                  <Link href={href} className={MENU_ITEM}>
                    <Icon name={icon} />
                    {t(label)}
                  </Link>
                </Popover.Close>
              ))}
          </SettingsMenu>
        </>
      }
    >
      <ExplorerToggle openClass="text-text-strong" />
      <nav aria-label={t("메뉴")}>
        {navigation.map(({ icon, label, href }) => (
          <SideLink key={href} as={Link} icon={icon} label={t(label)} href={href} isCurrent={isCurrent(href, pathname)} />
        ))}
      </nav>
    </SideMenu>
  );
}
