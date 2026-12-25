"use client";

import Link from "next/link";
import { Popover } from "radix-ui";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useCurrentPath } from "@/hooks/use-navigation";
import { isCurrent, navigation, templateMenu } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Tip, TipArea } from "@/components/ui/tip";
import { ExplorerToggle } from "./explorer-toggle";
import { CURRENT, MENU_ITEM, SIDE_ITEM } from "./nav-style";
import { ProfileMenu } from "./profile-menu";
import { SettingsMenu } from "./settings-menu";

export function ActivityBar({ version }: { version: string }) {
  const { t } = useTranslation();
  const pathname = useCurrentPath();
  return (
    <TipArea>
      <div className="fixed top-title bottom-status left-0 z-20 hidden w-12 flex-col justify-between border-r bg-shell lg:flex">
        <div>
          <ExplorerToggle openClass="text-text-strong" />
          <nav aria-label={t("메뉴")}>
            {navigation.map(({ icon, label, href }) => {
              const current = isCurrent(href, pathname);
              return (
                <Tip key={href} label={t(label)}>
                  <Link
                    href={href}
                    aria-label={t(label)}
                    aria-current={current ? "page" : undefined}
                    className={cn(SIDE_ITEM, current && CURRENT)}
                  >
                    <Icon name={icon} size={22} />
                  </Link>
                </Tip>
              );
            })}
          </nav>
        </div>
        <div className="pb-1.5">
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
        </div>
      </div>
    </TipArea>
  );
}
