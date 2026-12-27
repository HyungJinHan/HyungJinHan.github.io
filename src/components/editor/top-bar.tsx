import type { ElementType, ReactNode, Ref } from "react";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";

/** 맨 윗줄 양쪽의 아이콘 버튼 */
export const TOP_ITEM = "flex size-12 shrink-0 items-center justify-center text-text-dim";
/** 버튼이 없는 쪽을 비워 제목을 가운데에 둔다 */
export const TopSpace = () => <span className="w-12 shrink-0" />;

type TopBarProps = {
  ref?: Ref<HTMLDivElement>;
  title: ReactNode;
  /** 제목을 화면의 큰 제목으로 쓸 때 "h1" */
  as?: ElementType;
  left?: ReactNode;
  right?: ReactNode;
  className?: string;
  /** 제목 줄 아래에 이어 붙는 것 */
  children?: ReactNode;
};

/** 휴대폰의 맨 윗줄. 내려도 위에 남는다 */
export const TopBar = ({ ref, title, as: Title = "span", left, right, className, children }: TopBarProps) => (
  <div ref={ref} className={cn("sticky top-0 z-20 border-b bg-shell px-safe pt-[env(safe-area-inset-top)] lg:hidden", className)}>
    <div className="flex h-12 items-center">
      {left}
      <Title className="flex-1 truncate text-center font-medium text-text-strong">{title}</Title>
      {right}
    </div>
    {children}
  </div>
);

export const BackLink = ({ href, label }: { href: string; label: string }) => (
  <a href={href} aria-label={label} className={TOP_ITEM}>
    <Icon name="back" size={20} />
  </a>
);
