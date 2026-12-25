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

type TocProps = { items: TocItem[]; onNavigate?: () => void };

export function Toc({ items, onNavigate }: TocProps) {
  const { t } = useTranslation();
  const reading = useReadingId(items);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const box = list.current?.parentElement?.parentElement;
    const link = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !link || box.scrollHeight <= box.clientHeight) return;
    const offset = link.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (offset < 40 || offset > box.clientHeight - 60) box.scrollTop += offset - box.clientHeight / 2;
  }, [reading]);

  return (
    <nav aria-label={t("바로가기")}>
      <h2 className="mb-2 text-[13px] font-bold text-heading max-lg:hidden">{t("바로가기")}</h2>
      <ol ref={list} className="border-l border-guide">
        {items.map(({ id, text, depth }) => {
          const current = id === reading;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                title={text}
                onClick={onNavigate}
                aria-current={current ? "location" : undefined}
                style={{ paddingLeft: 14 + 14 * depth }}
                className={cn(
                  "-ml-px block truncate border-l-2 pr-2 text-[13px] leading-[26px] transition-colors max-lg:text-[15px] max-lg:leading-[44px]",
                  current ? "border-accent bg-selected text-text-strong" : "border-transparent text-text-dim hover:text-text-strong",
                )}
              >
                {text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
