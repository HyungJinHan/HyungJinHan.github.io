"use client";

import type { ComponentProps, ElementType, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon, MarkdownIcon, type IconName } from "@/components/icons";
import { cn } from "@/lib/utils";
import { TREE_ROW } from "./folder-tree";
import { SideFrame } from "./side-frame";

type ExplorerFrameProps = {
  className?: string;
  inert?: boolean;
  /** «폴더 모두 접기» 왼쪽에 놓는 버튼 */
  tools?: ReactNode;
  onCloseAll: () => void;
  /** 목록 위에 붙어 있는 것 */
  head?: ReactNode;
  /** 목록 아래에 붙어 있는 것 */
  foot?: ReactNode;
  /** 글 목록 */
  children: ReactNode;
};

/** PC 의 글 탐색기. 블로그와 글 관리가 함께 쓴다 */
export function ExplorerFrame({ tools, onCloseAll, children, ...props }: ExplorerFrameProps) {
  const { t } = useTranslation();
  return (
    <SideFrame
      {...props}
      title={t("글 탐색기")}
      tools={
        <>
          {tools}
          <ExplorerTool icon="collapse" label={t("폴더 모두 접기")} onClick={onCloseAll} />
        </>
      }
    >
      <nav aria-label={t("글")}>{children}</nav>
    </SideFrame>
  );
}

export const ExplorerTool = ({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className="flex size-7 items-center justify-center rounded transition-colors hover:text-text-strong"
  >
    <Icon name={icon} size={16} />
  </button>
);

type TreeLinkProps = Omit<ComponentProps<"a">, "title"> & { as?: ElementType; title: string; indent: number; isCurrent: boolean; className?: string; /** next/link 일 때만 */ prefetch?: false };

/** 탐색기의 글 한 줄 */
export const TreeLink = ({ as: Anchor = "a", title, indent, isCurrent, className, children, ...props }: TreeLinkProps) => (
  <Anchor
    title={title}
    aria-current={isCurrent ? "page" : undefined}
    style={{ paddingLeft: indent }}
    className={cn(TREE_ROW, "transition-colors", isCurrent ? "bg-selected text-text-strong" : "hover:bg-hover active:bg-selected", className)}
    {...props}
  >
    <MarkdownIcon />
    <span className="flex-1 truncate">{title}</span>
    {children}
  </Anchor>
);
