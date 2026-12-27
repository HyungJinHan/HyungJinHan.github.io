"use client";

import type { ComponentProps, ElementType, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon, MarkdownIcon, type IconName } from "@/components/icons";
import { cn } from "@/lib/utils";
import { TREE_ROW } from "./folder-tree";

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

/** PC 의 글 탐색기. 왼쪽 메뉴의 버튼으로 접고 편다 */
export function ExplorerFrame({ className, inert, tools, onCloseAll, head, foot, children }: ExplorerFrameProps) {
  const { t } = useTranslation();
  return (
    <aside
      aria-label={t("글 탐색기")}
      inert={inert}
      className={cn(
        "hidden w-sidebar overflow-hidden border-r bg-shell transition-[width,visibility] duration-200 explorer-closed:invisible explorer-closed:w-0 explorer-closed:border-r-0 lg:block",
        className,
      )}
    >
      <div className="flex h-full w-sidebar flex-col">
        <div className="flex h-9 shrink-0 items-center pr-1.5 pl-4 text-[13px] text-text-dim">
          <span className="flex-1">{t("글 탐색기")}</span>
          {tools}
          <ExplorerTool icon="collapse" label={t("폴더 모두 접기")} onClick={onCloseAll} />
        </div>
        {head}
        <nav aria-label={t("글")} className="hover-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-2">
          {children}
        </nav>
        {foot}
      </div>
    </aside>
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
