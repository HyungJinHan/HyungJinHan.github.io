"use client";

import Link from "next/link";
import { Popover } from "radix-ui";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { sideLists, templateMenu } from "@/config/navigation";
import { MENU_ITEM, SIDE_ITEM } from "./nav-style";
import { ProfileMenu } from "./profile-menu";
import { SettingsMenu } from "./settings-menu";
import { SideMenu } from "./side-menu";
import { SideToggle } from "./side-toggle";

export function ActivityBar({ version }: { version: string }) {
  const { t } = useTranslation();
  return (
    <SideMenu
      foot={
        <>
          <ProfileMenu side="right" className={SIDE_ITEM} imageClass="size-[18px]" />
          <SettingsMenu className={SIDE_ITEM} version={version} hasCredit>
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
      <SideToggle side="files" icon="files" label={t("글 탐색기")} />
      <SideToggle side="search" icon="search" label={t("검색")} />
      {sideLists.map(({ icon, label }) => (
        <SideToggle key={icon} side={icon} icon={icon} label={t(label)} />
      ))}
    </SideMenu>
  );
}
