"use client";

import { Icon } from "@/components/icons";
import { SEARCH_TOGGLE } from "@/components/search/search-panel";
import { site } from "@/config/site";
import { useShell } from "./shell-context";

const LIGHTS = ["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"];

export function TitleBar() {
  const { setPanel } = useShell();
  return (
    <header className="fixed inset-x-0 top-0 z-30 hidden h-title items-center justify-center border-b bg-shell lg:flex">
      <div aria-hidden="true" className="absolute left-3.5 flex gap-2">
        {LIGHTS.map((color) => (
          <span key={color} className={`size-3 rounded-full ${color}`} />
        ))}
      </div>
      <button
        type="button"
        {...SEARCH_TOGGLE}
        onClick={() => setPanel("search")}
        className="flex h-[26px] w-xl items-center gap-2 rounded-md border border-field-line bg-field px-2.5 text-[13px] text-text-dim transition-colors hover:border-accent"
      >
        <Icon name="search" size={14} />
        <span className="flex-1 text-left">{site.title} 검색</span>
        <kbd className="rounded-[3px] border border-field-line px-1.5 font-mono text-[11px]">/</kbd>
      </button>
    </header>
  );
}
