"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { Collapse } from "@/components/ui/collapse";
import { cn } from "@/lib/utils";

type SideSectionProps = {
  title: string;
  /** 제목 줄의 오른쪽 끝에 적는 말 */
  summary?: string;
  defaultOpen: boolean;
  children: ReactNode;
};

/** 글 탐색기 아래에 붙어 접고 펴는 칸 (개요 · 타임라인) */
export function SideSection({ title, summary, defaultOpen, children }: SideSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="shrink-0 border-t">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-[52px] w-full items-center gap-2 px-4 text-left text-[15px] font-bold transition-colors hover:bg-hover lg:h-[30px] lg:gap-1.5 lg:px-3 lg:text-[13px]"
      >
        <Icon name="chevron" size={12} className={cn("shrink-0 text-text-dim transition-transform", open && "rotate-90")} />
        {title}
        {summary && <span className="ml-auto text-[13px] font-normal text-text-dim lg:text-xs">{summary}</span>}
      </button>
      <Collapse open={open}>{children}</Collapse>
    </section>
  );
}
