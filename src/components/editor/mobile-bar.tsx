"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { isCurrent } from "@/config/navigation";
import { useCurrentPath } from "@/hooks/use-navigation";
import { isPostPath } from "@/lib/posts/translation";
import { cn } from "@/lib/utils";
import { ProfileMenu } from "./profile-menu";
import { PANEL_BUTTONS, useShell } from "./shell-context";
import { TOP_ITEM, TopBar } from "./top-bar";

/** 휴대폰의 맨 윗줄. 왼쪽은 홈, 오른쪽은 보는 화면에 쓰는 것과 톱니 */
export function MobileBar({ title }: { title: ReactNode }) {
  const { t } = useTranslation();
  const { panel, setPanel } = useShell();
  const pathname = useCurrentPath();
  const button = (icon: "outline" | "settings", label: string) => (
    <button
      type="button"
      aria-label={label}
      aria-expanded={panel === icon}
      onClick={() => setPanel(panel === icon ? null : icon)}
      className={cn(TOP_ITEM, "w-11", panel === icon && "text-text-strong")}
    >
      <Icon name={icon} size={21} />
    </button>
  );
  return (
    <TopBar
      className="mr-[calc(env(safe-area-inset-right)*-1)] ml-[calc(env(safe-area-inset-left)*-1)]"
      title={title}
      left={
        <Link href="/" aria-label={t("홈")} onClick={() => setPanel(null)} className={cn(TOP_ITEM, "ml-0.5", isCurrent("/", pathname) && "text-text-strong")}>
          <Icon name="home" size={21} />
        </Link>
      }
      right={
        <span {...PANEL_BUTTONS} className="mr-0.5 flex">
          {isPostPath(pathname) && button("outline", t("목차"))}
          <ProfileMenu side="bottom" className={cn(TOP_ITEM, "w-11")} imageClass="size-5" />
          {button("settings", t("설정"))}
        </span>
      }
    />
  );
}
