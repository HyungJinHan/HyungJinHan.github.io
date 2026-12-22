"use client";

import { Icon } from "@/components/icons";
import { useScrollPercent } from "@/hooks/use-scroll";

export function StatusBar({ postCount }: { postCount: number }) {
  const percent = useScrollPercent();
  return (
    <footer className="fixed inset-x-0 bottom-0 z-20 hidden h-status items-center gap-[18px] border-t bg-shell pr-4 text-xs text-text-dim lg:flex">
      <span aria-hidden="true" className="flex h-status w-[34px] items-center justify-center bg-remote text-white">
        <Icon name="code" size={14} />
      </span>
      <span className="flex items-center gap-[5px]">
        <Icon name="branch" size={13} />
        main
      </span>
      <span className="ml-auto tabular-nums">{percent}%</span>
      <span>글 {postCount}개</span>
      <span>UTF-8</span>
      <span>Markdown</span>
    </footer>
  );
}
