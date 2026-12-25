"use client";

import { useId, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";

type ListSectionProps = { name: string; /** 제목 오른쪽 */ side?: ReactNode; className?: string; children: ReactNode };

/** 변경 사항의 왼쪽 목록을 나누는 칸. 제목을 누르면 접힌다 */
export function ListSection({ name, side, className, children }: ListSectionProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(true);
  return (
    <section aria-label={name} className={cn("pb-1", className)}>
      <div className="flex h-11 items-center pr-4 transition-colors hover:bg-hover lg:h-7 lg:pr-3">
        <h2 className="h-full min-w-0 flex-1 text-[15px] font-bold lg:text-[13px]">
          <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setIsOpen(!isOpen)} className="flex size-full items-center gap-1.5 pl-3 lg:pl-2">
            <Icon name="chevron" size={14} className={cn("shrink-0 text-text-dim transition-transform", isOpen && "rotate-90")} />
            {name}
          </button>
        </h2>
        {side}
      </div>
      <div id={id} hidden={!isOpen}>
        {children}
      </div>
    </section>
  );
}
