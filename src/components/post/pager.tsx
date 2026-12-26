"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { homePath } from "@/lib/posts/paths";
import { cn } from "@/lib/utils";

const ITEM = "flex size-9 items-center justify-center rounded text-sm transition-colors max-sm:size-11";

/** 1 … 4 [5] 6 … 10 — 처음 · 끝 · 지금 앞뒤만 보인다 */
export function pageNumbers(current: number, total: number) {
  const near = Array.from({ length: total }, (_, index) => index + 1).filter(
    (page) => page === 1 || page === total || Math.abs(page - current) <= 1,
  );
  return near.flatMap((page, index) => (index > 0 && page - near[index - 1] > 1 ? [null, page] : [page]));
}

export function Pager({ current, total }: { current: number; total: number }) {
  const { t } = useTranslation();
  const arrow = (page: number, label: string, className?: string) =>
    page >= 1 && page <= total ? (
      <Link href={homePath(page)} aria-label={label} className={cn(ITEM, "text-text-dim hover:bg-hover")}>
        <Icon name="chevron" size={14} className={className} />
      </Link>
    ) : (
      <span className={cn(ITEM, "sm:first:hidden")} />
    );
  return (
    <nav
      aria-label={t("쪽 이동")}
      // 첫 글자가 위 코드의 첫 글자와 나란하도록, 줄 번호 칸(52px)에서 버튼 안쪽 여백만큼 뺀다
      className={cn("mt-6 flex items-center justify-center gap-1 font-mono sm:mt-5 sm:justify-start", current === 1 ? "sm:pl-[47px]" : "sm:pl-[41px]")}
    >
      {arrow(current - 1, t("이전 쪽"), "rotate-180")}
      {pageNumbers(current, total).map((page, index) =>
        page === null ? (
          <span key={`gap-${index}`} className="px-1 text-text-dim">
            …
          </span>
        ) : (
          <Link
            key={page}
            href={homePath(page)}
            aria-label={t("{{page}}쪽", { page })}
            aria-current={page === current ? "page" : undefined}
            className={cn(ITEM, page === current ? "font-bold text-text-strong" : "text-syntax-number hover:bg-hover")}
          >
            {page === current && <Bracket>[</Bracket>}
            {page}
            {page === current && <Bracket>]</Bracket>}
          </Link>
        ),
      )}
      {arrow(current + 1, t("다음 쪽"))}
    </nav>
  );
}

const Bracket = ({ children }: { children: string }) => (
  <span aria-hidden="true" className="font-normal text-text-dim">
    {children}
  </span>
);
