"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { useCurrentPath } from "@/hooks/use-navigation";
import { isCurrent, navigation } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Tip, TipArea } from "@/components/ui/tip";
import { ExplorerToggle } from "./explorer-toggle";
import { CURRENT, SIDE_ITEM } from "./nav-style";
import { ProfileMenu } from "./profile-menu";
import { SettingsMenu } from "./settings-menu";

export function ActivityBar() {
  const pathname = useCurrentPath();
  return (
    <TipArea>
      <div className="fixed top-title bottom-status left-0 z-20 hidden w-12 flex-col justify-between border-r bg-shell lg:flex">
        <div>
          <ExplorerToggle openClass="text-text-strong" />
          <nav aria-label="메뉴">
            {navigation.map(({ icon, label, href }) => {
              const current = isCurrent(href, pathname);
              return (
                <Tip key={href} label={label}>
                  <Link
                    href={href}
                    aria-label={label}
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
          <SettingsMenu className={SIDE_ITEM} />
        </div>
      </div>
    </TipArea>
  );
}
