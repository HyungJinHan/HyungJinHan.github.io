import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type MessageProps = { className?: string; art: ReactNode; title: string; detail: string; actions: ReactNode; children?: ReactNode };

/** 404 · 오류 화면의 가운데 안내 */
export function Message({ className, art, title, detail, actions, children }: MessageProps) {
  return (
    <div className={cn("w-full text-center", className)}>
      {art}
      <h1 className="mt-5 mb-1.5 text-[22px] leading-snug font-medium text-heading lg:text-[26px]">{title}</h1>
      <p className="mb-[22px] text-[15px] text-text-dim">{detail}</p>
      <div className="flex justify-center gap-2">{actions}</div>
      {children}
    </div>
  );
}
