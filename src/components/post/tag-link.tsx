import Link from "next/link";
import type { ReactNode } from "react";
import { tagPath } from "@/lib/posts/paths";
import { cn } from "@/lib/utils";
import { Name } from "./name";

export const CHIP = "rounded border border-field-line px-2 py-[3px] text-xs text-text-dim";

type ChipLinkProps = { href: string; className?: string; children: ReactNode };

/** 태그 · 카테고리로 가는 작은 상자 */
export function ChipLink({ href, className, children }: ChipLinkProps) {
  return (
    <Link
      href={href}
      prefetch={false}
      className={cn(
        CHIP,
        "transition-colors hover:border-accent hover:text-text-strong",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function TagLink({ name, className }: { name: string; className?: string }) {
  return (
    <ChipLink href={tagPath(name)} className={className}>
      <Name of={name} />
    </ChipLink>
  );
}
