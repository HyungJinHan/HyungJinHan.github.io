"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Collapse } from "@/components/ui/collapse";
import type { ExplorerPost } from "@/lib/posts/explorer-tree";
import { localize, type Translated } from "@/lib/posts/translation";
import { cn } from "@/lib/utils";

export type RecentUpdate = Translated<{ title: string; url: string }> & { date: string };

type TimelineProps = {
  /** 보고 있는 글. 없으면 최근 업데이트를 보인다 */
  post?: ExplorerPost;
  recent: RecentUpdate[];
  defaultOpen: boolean;
  onNavigate?: () => void;
};

export function Timeline({ post, recent, defaultOpen, onNavigate }: TimelineProps) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(defaultOpen);
  const history = post && [
    ...(post.updated && post.updated !== post.date ? [{ label: t("수정"), date: post.updated }] : []),
    { label: t("게시"), date: post.date },
  ];
  const latest = history?.[0];
  const summary = !latest ? t("최근 업데이트") : defaultOpen ? t("이 글") : `${latest.label} ${latest.date}`;
  return (
    <section className="shrink-0 border-t">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-[52px] w-full items-center gap-2 px-4 text-left text-[15px] font-bold transition-colors hover:bg-hover lg:h-[30px] lg:gap-1.5 lg:px-3 lg:text-[13px]"
      >
        <Icon name="chevron" size={12} className={cn("shrink-0 text-text-dim transition-transform", open && "rotate-90")} />
        {t("타임라인")}
        <span className="ml-auto text-[13px] font-normal text-text-dim lg:text-xs">{summary}</span>
      </button>
      <Collapse open={open}>
        <ol className="pb-2.5 text-[13px]">
          {history
            ? history.map(({ label, date }, index) => (
                <li key={label} className="flex h-[26px] items-center gap-[9px] pr-3.5 pl-[18px]">
                  <Dot first={index === 0} last={index === history.length - 1} />
                  <span className="flex-1">{label}</span>
                  <time className="text-xs text-text-dim">{date}</time>
                </li>
              ))
            : recent.map((item) => localize(item, i18n.language)).map(({ title, url, date }, index) => (
                <li key={url}>
                  <Link
                    href={url}
                    prefetch={false}
                    onClick={onNavigate}
                    className="flex h-[42px] items-center gap-[9px] pr-3.5 pl-[18px] transition-colors hover:bg-hover"
                  >
                    <Dot first={index === 0} last={index === recent.length - 1} />
                    <span className="min-w-0 flex-1 leading-[18px]">
                      <span className="block truncate">{title}</span>
                      <time className="text-xs text-text-dim">{date}</time>
                    </span>
                  </Link>
                </li>
              ))}
        </ol>
      </Collapse>
    </section>
  );
}

export function Dot({ first, last }: { first: boolean; last: boolean }) {
  return (
    <span aria-hidden="true" className="flex w-[9px] shrink-0 flex-col items-center self-stretch">
      <span className={cn("w-px flex-1", !first && "bg-guide")} />
      <span className={cn("size-[7px] rounded-full border-[1.5px]", first ? "border-accent bg-accent" : "border-text-dim")} />
      <span className={cn("w-px flex-1", !last && "bg-guide")} />
    </span>
  );
}
