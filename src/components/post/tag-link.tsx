import Link from "next/link";
import { tagPath } from "@/lib/posts/paths";

export function TagLink({ name }: { name: string }) {
  return (
    <Link
      href={tagPath(name)}
      prefetch={false}
      className="rounded border border-field-line px-2 py-[3px] text-xs text-text-dim transition-colors hover:border-accent hover:text-text-strong"
    >
      {name}
    </Link>
  );
}
