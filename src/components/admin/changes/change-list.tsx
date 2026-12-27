"use client";

import { useTranslation } from "react-i18next";
import { Icon, MarkdownIcon } from "@/components/icons";
import { isRemovalKind, type Change } from "@/lib/admin/changes";
import { isStarter } from "@/lib/admin/drafts";
import { pick, unpick } from "@/lib/admin/picks";
import { changesPath } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { ListSection } from "./list-section";

const KIND = {
  new: { label: "새 글", color: "text-code" },
  edit: { label: "수정", color: "text-syntax-number" },
  about: { label: "수정", color: "text-syntax-number" },
  blog: { label: "수정", color: "text-syntax-number" },
  visibility: { label: "수정", color: "text-syntax-number" },
  samples: { label: "삭제", color: "text-hash" },
  delete: { label: "삭제", color: "text-hash" },
};

type ChangeListProps = { changes: Change[]; picked: Change[]; current?: string; onUndo: (change: Change) => void };

/** 담은 것은 한꺼번에 올라가고, 담지 않은 것은 남는다. «변경 사항»은 비어 있어도 자리를 지킨다 */
export const ChangeList = ({ changes, picked, ...props }: ChangeListProps) => {
  const { t } = useTranslation();
  return (
    <>
      {picked.length > 0 && <Group name={t("올릴 것")} changes={picked} isPicked {...props} />}
      <Group name={t("변경 사항")} changes={changes.filter((change) => !picked.includes(change))} {...props} />
    </>
  );
};

type GroupProps = Omit<ChangeListProps, "picked"> & { name: string; isPicked?: boolean };

function Group({ name, changes, isPicked, current, onUndo }: GroupProps) {
  const { t } = useTranslation();
  const move = isPicked ? unpick : pick;
  return (
    <ListSection
      name={name}
      side={
        <>
          {changes.length > 0 && (
            <button
              type="button"
              aria-label={isPicked ? t("모두 빼기") : t("모두 담기")}
              title={isPicked ? t("모두 빼기") : t("모두 담기")}
              onClick={() => move(changes)}
              className="flex size-11 items-center justify-center rounded text-text-strong transition-colors hover:bg-field-line lg:mr-1 lg:size-[26px]"
            >
              <Icon name={isPicked ? "minus" : "plus"} size={15} />
            </button>
          )}
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-selected px-1.5 text-xs leading-none text-text-strong tabular-nums lg:h-4 lg:min-w-4 lg:px-1 lg:text-[11px]">{changes.length}</span>
        </>
      }
    >
      <ul>
        {changes.map((change) => {
          const { label, color } = KIND[change.kind];
          const isCurrent = change.id === current;
          return (
            <li
              key={change.id}
              className={cn(
                "relative flex h-12 items-center gap-2 pr-1 pl-6 text-[15px] transition-colors lg:h-7 lg:pl-5 lg:text-[13px]",
                isCurrent ? "bg-selected text-text-strong" : "hover:bg-hover",
              )}
            >
              {change.kind === "about" ? <Icon name="info" size={14} /> : change.kind === "blog" ? <Icon name="sliders" size={14} /> : <MarkdownIcon />}
              <a
                href={changesPath(change.id)}
                title={change.title}
                aria-current={isCurrent ? "true" : undefined}
                className={cn("flex-1 truncate after:absolute after:inset-0", isRemovalKind(change.kind) && "line-through")}
              >
                {change.title}
              </a>
              <span className={color}>{change.kind === "new" && isStarter(change.id) ? t("새 틀") : t(label)}</span>
              <button
                type="button"
                aria-label={t("{{title}} 되돌리기", { title: change.title })}
                title={t("되돌리기")}
                onClick={() => onUndo(change)}
                className="relative flex size-11 items-center justify-center rounded text-text-dim transition-colors hover:text-text-strong lg:size-[26px]"
              >
                <Icon name="undo" size={14} />
              </button>
              <button
                type="button"
                aria-label={isPicked ? t("{{title}} 빼기", { title: change.title }) : t("{{title}} 담기", { title: change.title })}
                title={isPicked ? t("올릴 것에서 빼기") : t("올릴 것에 담기")}
                onClick={() => move([change])}
                className="relative -ml-2 flex size-11 shrink-0 items-center justify-center rounded text-text-strong transition-colors hover:bg-field-line lg:size-[26px]"
              >
                <Icon name={isPicked ? "minus" : "plus"} size={15} />
              </button>
            </li>
          );
        })}
      </ul>
    </ListSection>
  );
}
