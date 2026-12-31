import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const TAB = "flex h-tabs max-w-80 items-center gap-2 border-t-2 border-r px-3.5 text-[13px]";

export const CLOSE = "shrink-0 rounded transition-colors hover:bg-hover";

/** PC 의 편집기 위에 놓이는 탭 줄 */
export const TabBar = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cn("hidden h-tabs shrink-0 bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex", className)}>{children}</div>
);

type FileTabProps = {
  /** 제목을 감싸는 태그 */
  as?: ElementType;
  icon: ReactNode;
  title: ReactNode;
  /** 마우스를 올리면 보이는 전체 이름 */
  hint?: string;
  className?: string;
  /** 이름 뒤에 붙는 것 */
  children?: ReactNode;
  "data-active"?: string;
};

/** 열려 있는 탭 */
export const FileTab = ({ as: Title = "span", icon, title, hint, className, children, ...props }: FileTabProps) => (
  <div {...props} title={hint} className={cn(TAB, "min-w-0 border-t-accent bg-editor text-text-strong", className)}>
    {icon}
    <Title className="truncate">{title}</Title>
    {children}
  </div>
);
