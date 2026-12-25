import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ToastProps = { icon: ReactNode; title: string; description: string; actions: ReactNode };

/** 화면 구석. 휴대폰에서는 아래 메뉴 바로 위 */
export const CORNER =
  "fixed inset-x-3 bottom-[calc(var(--spacing-nav)+12px)] z-30 animate-toast rounded-lg border border-field-line bg-widget shadow-[0_6px_20px_rgb(0_0_0/.3)] sm:left-auto lg:right-3.5 lg:bottom-[calc(var(--spacing-dock)+14px)]";

/** 화면 구석의 알림 */
export const Toast = ({ icon, title, description, actions }: ToastProps) => (
  <div role="status" data-toast="" className={cn(CORNER, "flex gap-3 px-4 py-3.5 sm:w-[420px]")}>
    <span className="mt-0.5 shrink-0">{icon}</span>
    <div className="min-w-0 flex-1">
      <p className="text-[15px] font-medium text-text-strong lg:text-sm">{title}</p>
      <p className="mt-[3px] text-sm leading-[1.55] text-text-dim lg:text-[13px]">{description}</p>
      <div className="mt-3 flex justify-end gap-2">{actions}</div>
    </div>
  </div>
);
