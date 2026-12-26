"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import type { Choice } from "@/lib/admin/category-names";
import { cn } from "@/lib/utils";

/** 고를 것이 없을 때의 안내 */
export const NoChoice = ({ text }: { text?: string }) => <p className="px-2.5 py-2 text-sm leading-relaxed break-keep text-text-dim">{text}</p>;

type ChoiceRowProps = { id?: string; choice: Choice; isChosen: boolean; isActive?: boolean; onChoose: (name: string) => void };

export function ChoiceRow({ id, choice: { name, count, kind }, isChosen, isActive = false, onChoose }: ChoiceRowProps) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      role="option"
      id={id}
      // PC 는 입력칸에서 화살표로 고른다
      tabIndex={id ? -1 : undefined}
      aria-selected={isChosen}
      data-active={isActive || undefined}
      onClick={() => onChoose(name)}
      className={cn(
        "flex h-11 w-full items-center gap-2 rounded px-2.5 text-left text-[15px] transition-colors hover:bg-hover active:bg-selected aria-selected:text-text-strong data-active:bg-selected lg:h-8 lg:text-sm",
        kind === "none" && "text-text-dim",
        kind === "new" && "text-link",
      )}
    >
      {kind === "new" && <Icon name="plus" size={14} className="shrink-0" />}
      <span className="min-w-0 flex-1 truncate">{kind === "none" ? t("없음") : kind === "new" ? t("«{{name}}» 새로 만들기", { name }) : name}</span>
      {isChosen && <Icon name="check" size={14} className="shrink-0 text-link" />}
      {count !== undefined && <span className="shrink-0 font-mono text-xs text-text-dim">{count}</span>}
    </button>
  );
}
