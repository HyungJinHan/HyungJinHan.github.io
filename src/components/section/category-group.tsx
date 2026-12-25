"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { FolderIcon, Icon, MarkdownIcon } from "@/components/icons";
import { Name } from "@/components/post/name";
import { Collapse } from "@/components/ui/collapse";
import { nameOf } from "@/lib/i18n";
import { localize, type Translated } from "@/lib/posts/translation";
import { cn } from "@/lib/utils";

type Title = Translated<{ title: string; url: string }>;

export type CategoryItem = { date: string } & (
  | { type: "folder"; href: string; name: string; count: number; /** 최근 글 몇 개 */ latest: Title[] }
  | { type: "post"; post: Title }
);

type CategoryGroupProps = { name: string; count: number; items: CategoryItem[] };

/** 확장 프로그램 목록처럼 늘어놓은 큰 카테고리 한 묶음. 머리를 누르면 접고 편다 */
export function CategoryGroup({ name, count, items }: CategoryGroupProps) {
  const [open, setOpen] = useState(true);
  return (
    <section className="mb-2.5 lg:mb-3.5">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex h-11 w-full items-center gap-2 bg-shell px-2 text-left text-[15px] font-bold text-text-strong transition-colors hover:bg-hover active:bg-selected lg:h-[30px] lg:text-[13px]"
        >
          <Icon
            name="chevron"
            size={12}
            className={cn("shrink-0 text-text-dim transition-transform", open && "rotate-90")}
          />
          <span className="flex-1 truncate"><Name of={name} /></span>
          <span className="min-w-5 rounded-full bg-selected px-1.5 text-center text-[11px] leading-[18px] font-normal text-text">
            {count}
          </span>
        </button>
      </h2>
      <Collapse open={open}>
        <ul className="grid py-1 sm:grid-cols-2 sm:gap-x-5">
          {items.map((item) => (
            <li key={item.type === "post" ? item.post.url : item.href} className="min-w-0">
              <CategoryRow {...item} />
            </li>
          ))}
        </ul>
      </Collapse>
    </section>
  );
}

function CategoryRow(item: CategoryItem) {
  const { t, i18n } = useTranslation();
  const titleOf = (post: Title) => localize(post, i18n.language);
  const { type, date } = item;
  const { href, name, count, summary } =
    item.type === "folder"
      ? { ...item, name: nameOf(item.name, i18n.language), summary: item.latest.map((post) => titleOf(post).title).join(", ") }
      : { href: titleOf(item.post).url, name: titleOf(item.post).title };
  return (
    <Link
      href={href}
      prefetch={false}
      className="flex h-[76px] items-center gap-3 rounded px-2 transition-colors hover:bg-hover active:bg-selected lg:h-[72px]"
    >
      <Tile>{type === "folder" ? <FolderIcon size={24} /> : <MarkdownIcon size={16} />}</Tile>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="min-w-0 flex-1 truncate font-bold text-text-strong lg:text-[15px]">{name}</span>
          {count !== undefined && <span className="shrink-0 text-xs text-text-dim">{t("글 {{count}}", { count })}</span>}
        </span>
        {summary && <span className="mt-px block truncate text-[13px]">{summary}</span>}
        <span className="mt-px block text-xs text-text-dim">
          {type === "folder" ? t("최근 글 {{date}}", { date }) : t("글 · {{date}}", { date })}
        </span>
      </span>
    </Link>
  );
}

const Tile = ({ children }: { children: ReactNode }) => (
  <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-selected">{children}</span>
);
