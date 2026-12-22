import type { ReactNode } from "react";

type MessageProps = { art: ReactNode; title: string; detail: string; actions: ReactNode; children?: ReactNode };

/** 404 · 오류 화면의 가운데 안내 */
export function Message({ art, title, detail, actions, children }: MessageProps) {
  return (
    <div className="w-full text-center">
      {art}
      <h1 className="mt-5 mb-1.5 text-[22px] leading-snug font-medium text-heading lg:text-[26px]">{title}</h1>
      <p className="mb-[22px] text-[15px] text-text-dim">{detail}</p>
      <div className="flex justify-center gap-2">{actions}</div>
      {children}
    </div>
  );
}
