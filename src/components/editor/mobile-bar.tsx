"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { ProfileMenu } from "./profile-menu";
import { useShell } from "./shell-context";
import { TOP_ITEM, TopBar } from "./top-bar";

export function MobileBar({ title }: { title: ReactNode }) {
  const { t } = useTranslation();
  const { setPanel } = useShell();
  return (
    <TopBar
      className="mr-[calc(env(safe-area-inset-right)*-1)] ml-[calc(env(safe-area-inset-left)*-1)]"
      title={title}
      left={
        <button type="button" aria-label={t("탐색기 열기")} onClick={() => setPanel("drawer")} className={cn(TOP_ITEM, "ml-0.5")}>
          <Icon name="menu" size={20} />
        </button>
      }
      right={<ProfileMenu side="bottom" className={cn(TOP_ITEM, "mr-0.5")} imageClass="size-5" />}
    />
  );
}
