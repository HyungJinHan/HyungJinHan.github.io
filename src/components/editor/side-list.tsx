"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useCurrentPath } from "@/hooks/use-navigation";
import { samePath } from "@/lib/posts/find";
import { cn } from "@/lib/utils";

/** 왼쪽 칸 위쪽의 찾기 칸 */
export const SideFilter = ({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) => (
  <div className="shrink-0 px-3 pb-2">
    <input
      type="text"
      aria-label={label}
      placeholder={label}
      autoComplete="off"
      spellCheck={false}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-7 w-full rounded border border-field-line bg-field px-2 text-[13px] text-text-strong outline-none placeholder:text-text-dim focus:border-accent"
    />
  </div>
);

export const SideEmpty = ({ children }: { children: ReactNode }) => <p className="px-4 py-2 text-[13px] text-text-dim">{children}</p>;

type SideRowProps = { href: string; icon: ReactNode; count: number; indent?: number; isCurrent?: boolean; onClick?: () => void; children: ReactNode };

/** 이름과 글 수가 있는 한 줄 */
export function SideRow({ href, icon, count, indent = 16, isCurrent, onClick, children }: SideRowProps) {
  const isHere = samePath(href, useCurrentPath());
  const current = isCurrent ?? isHere;
  return (
    <Link
      href={href}
      prefetch={false}
      onClick={onClick}
      aria-current={current ? "page" : undefined}
      style={{ paddingLeft: indent }}
      className={cn("flex h-[26px] items-center gap-2 pr-3 text-[13px] transition-colors", current ? "bg-selected text-text-strong" : "hover:bg-hover active:bg-selected")}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <span className="shrink-0 text-xs text-text-dim">{count}</span>
    </Link>
  );
}
