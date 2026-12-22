"use client";

import { useCopied } from "@/hooks/use-copied";

export function CopyLink({ url }: { url: string }) {
  const { copied, copy } = useCopied();
  return (
    <button type="button" onClick={() => copy(url)} aria-live="polite" className="hover:text-text-strong">
      {copied ? "복사됨" : "링크 복사"}
    </button>
  );
}
