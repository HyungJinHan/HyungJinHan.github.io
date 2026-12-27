import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";

/** PC 의 맨 아래 상태 줄 */
export const StatusFrame = ({ branch, isOffline = false, children }: { branch: string; isOffline?: boolean; children: ReactNode }) => (
  <footer className="fixed inset-x-0 bottom-0 z-20 hidden h-status items-center gap-[18px] border-t bg-shell pr-4 text-xs text-text-dim lg:flex">
    <span aria-hidden="true" className={cn("flex h-status w-[34px] items-center justify-center text-white", isOffline ? "bg-danger" : "bg-remote")}>
      <Icon name={isOffline ? "offline" : "code"} size={14} />
    </span>
    <span className="flex items-center gap-[5px]">
      <Icon name="branch" size={13} />
      {branch}
    </span>
    {children}
  </footer>
);

/** 상태 줄에서 불러오는 중임을 알린다 */
export const StatusLoading = ({ children }: { children: ReactNode }) => (
  <span className="flex items-center gap-1.5">
    <Icon name="sync" size={12} className="animate-spin" />
    {children}
  </span>
);
