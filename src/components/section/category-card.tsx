"use client";

import Link from "next/link";
import { useState } from "react";
import { FolderIcon, Icon } from "@/components/icons";
import { Collapse } from "@/components/ui/collapse";
import { cn } from "@/lib/utils";

type CategoryCardProps = {
  name: string;
  count: number;
  children: { name: string; count: number; href: string }[];
};

/** 큰 카테고리 한 묶음. 머리를 누르면 하위 카테고리를 접고 편다 */
export function CategoryCard({ name, count, children }: CategoryCardProps) {
  const [open, setOpen] = useState(true);
  return (
    <section className="mb-4 overflow-hidden rounded-md border bg-shell lg:text-[15px]">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex h-[52px] w-full items-center gap-3 px-4 text-left transition-colors hover:bg-hover active:bg-selected lg:h-[46px]"
        >
          <FolderIcon size={18} />
          <span className="font-medium text-text-strong">{name}</span>
          <span className="flex-1 truncate text-[13px] text-text-dim">
            카테고리 {children.length} · 글 {count}
          </span>
          <Icon
            name="chevron"
            size={14}
            className={cn("shrink-0 text-text-dim transition-transform", open && "rotate-90")}
          />
        </button>
      </h2>
      <Collapse open={open}>
        <ul>
          {children.map((child) => (
            <li key={child.href} className="border-t">
              <Link
                href={child.href}
                prefetch={false}
                className="flex h-12 items-center gap-3 pr-4 pl-[34px] text-link transition-colors hover:bg-hover active:bg-selected lg:h-[42px]"
              >
                <Icon name="folder" size={16} className="shrink-0 text-text-dim" />
                <span className="flex-1 truncate">{child.name}</span>
                <span className="text-[13px] text-text-dim">글 {child.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Collapse>
    </section>
  );
}
