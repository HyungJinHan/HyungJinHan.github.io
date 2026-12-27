"use client";

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useScrollValue } from "@/hooks/use-scroll";
import type { TocItem } from "@/lib/markdown/toc";
import { cn } from "@/lib/utils";

/** 제목이 화면 위쪽 이만큼 안에 들어오면 그 부분을 읽고 있다고 본다 */
const READING_LINE = 140;

function useReadingId(items: TocItem[]) {
  return useScrollValue(() => {
    let current = items[0].id;
    for (const { id } of items) {
      const top = document.getElementById(id)?.getBoundingClientRect().top;
      if (top !== undefined && top > READING_LINE) break;
      if (top !== undefined) current = id;
    }
    return current;
  }, items[0].id);
}

const LOOK = {
  // 휴대폰의 아래 창
  sheet: {
    list: "border-l border-guide",
    row: "-ml-px block truncate border-l-2 pr-2 text-[15px] leading-[44px]",
    current: "border-accent bg-selected text-text-strong",
    other: "border-transparent text-text-dim hover:text-text-strong",
    indent: 14,
  },
  // PC 왼쪽 칸의 «개요»
  side: {
    list: "pb-1.5",
    row: "block truncate pr-3.5 text-[13px] leading-[26px]",
    current: "bg-selected text-text-strong",
    other: "hover:bg-hover",
    indent: 18,
  },
};

type TocProps = { look: keyof typeof LOOK; items: TocItem[]; onNavigate?: () => void; className?: string };

export function Toc({ look, items, onNavigate, className }: TocProps) {
  const { t } = useTranslation();
  const reading = useReadingId(items);
  const list = useRef<HTMLOListElement>(null);
  const { list: listClass, row, current: currentClass, other, indent } = LOOK[look];

  useEffect(() => {
    const box = list.current?.closest<HTMLElement>("[data-toc-box]");
    const link = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !link || box.scrollHeight <= box.clientHeight) return;
    const offset = link.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (offset < 40 || offset > box.clientHeight - 60) box.scrollTop += offset - box.clientHeight / 2;
  }, [reading]);

  return (
    <nav aria-label={t("목차")} data-toc-box={look === "side" ? "" : undefined} className={className}>
      <ol ref={list} className={listClass}>
        {items.map(({ id, text, depth }) => {
          const current = id === reading;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                title={text}
                onClick={onNavigate}
                aria-current={current ? "location" : undefined}
                style={{ paddingLeft: indent + 14 * depth }}
                className={cn("transition-colors", row, current ? currentClass : other)}
              >
                {look === "side" && (
                  <span aria-hidden="true" className="mr-2 font-mono text-xs text-text-dim">
                    #
                  </span>
                )}
                {text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
