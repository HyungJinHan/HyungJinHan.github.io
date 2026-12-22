import Link from "next/link";
import { tagPath } from "@/lib/posts/paths";
import { cn } from "@/lib/utils";

export function TagLink({ name, className }: { name: string; className?: string }) {
  return (
    <Link
      href={tagPath(name)}
      prefetch={false}
      className={cn(
        "rounded border border-field-line px-2 py-[3px] text-xs text-text-dim transition-colors hover:border-accent hover:text-text-strong",
        className,
      )}
    >
      {name}
    </Link>
  );
}
