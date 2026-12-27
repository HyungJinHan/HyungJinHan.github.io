"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { site } from "@/config/site";
import { PANEL_BUTTONS, useShell } from "./shell-context";
import { SidebarToggle } from "./sidebar-toggle";
import { WindowButtons } from "./window-buttons";

export function TitleBar() {
  const { t } = useTranslation();
  const { setPanel } = useShell();
  return (
    <header className="fixed inset-x-0 top-0 z-30 hidden h-title items-center justify-center border-b bg-shell lg:flex">
      <WindowButtons />
      <SidebarToggle />
      <button
        type="button"
        {...PANEL_BUTTONS}
        onClick={() => setPanel("search")}
        className="flex h-[26px] w-xl items-center gap-2 rounded-md border border-field-line bg-field px-2.5 text-[13px] text-text-dim transition-colors hover:border-accent"
      >
        <Icon name="search" size={14} />
        <span className="flex-1 text-left">{t("{{title}} 검색", { title: site.title })}</span>
        <kbd className="rounded-[3px] border border-field-line px-1.5 font-mono text-[11px]">/</kbd>
      </button>
    </header>
  );
}
