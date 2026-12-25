"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { ProfileMenu } from "./profile-menu";
import { useShell } from "./shell-context";

const BUTTON = "flex size-12 shrink-0 items-center justify-center text-text-dim";

export function MobileBar({ title }: { title: ReactNode }) {
  const { t } = useTranslation();
  const { setPanel } = useShell();
  return (
    <div className="sticky top-0 z-20 mr-[calc(env(safe-area-inset-right)*-1)] ml-[calc(env(safe-area-inset-left)*-1)] border-b bg-shell px-safe pt-[env(safe-area-inset-top)] lg:hidden">
      <div className="flex h-12 items-center px-0.5">
        <button type="button" aria-label={t("탐색기 열기")} onClick={() => setPanel("drawer")} className={BUTTON}>
          <Icon name="menu" size={20} />
        </button>
        <span className="flex-1 truncate text-center font-medium text-text-strong">{title}</span>
        <ProfileMenu side="bottom" className={BUTTON} imageClass="size-5" />
      </div>
    </div>
  );
}
