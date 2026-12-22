"use client";

import { Icon, MarkdownIcon } from "@/components/icons";
import type { Change } from "@/lib/admin/changes";
import { changesPath } from "@/lib/admin/route";
import { cn } from "@/lib/utils";

const KIND = {
  new: { label: "새 글", color: "text-code" },
  edit: { label: "수정", color: "text-syntax-number" },
  profile: { label: "수정", color: "text-syntax-number" },
  delete: { label: "삭제", color: "text-hash" },
};

type ChangeListProps = { changes: Change[]; current?: string; onUndo: (change: Change) => void };

export const ChangeList = ({ changes, current, onUndo }: ChangeListProps) => (
  <section aria-label="바뀐 내용">
    <h2 className="flex h-10 items-center justify-between px-4 text-[13px] font-bold lg:h-[30px] lg:px-3.5">
      바뀐 내용<span className="font-normal text-text-dim">{changes.length}</span>
    </h2>
    <ul>
      {changes.map((change) => {
        const { label, color } = KIND[change.kind];
        const isCurrent = change.id === current;
        return (
          <li
            key={change.id}
            className={cn(
              "relative flex h-12 items-center gap-2 pr-1 pl-4 text-[15px] transition-colors lg:h-7 lg:pl-3.5 lg:text-[13px]",
              isCurrent ? "bg-selected text-text-strong" : "hover:bg-hover",
            )}
          >
            {change.kind === "profile" ? <Icon name="info" size={14} /> : <MarkdownIcon />}
            <a
              href={changesPath(change.id)}
              title={change.title}
              aria-current={isCurrent ? "true" : undefined}
              className={cn("flex-1 truncate after:absolute after:inset-0", change.kind === "delete" && "line-through")}
            >
              {change.title}
            </a>
            <span className={color}>{label}</span>
            <button
              type="button"
              aria-label={`${change.title} 되돌리기`}
              title="되돌리기"
              onClick={() => onUndo(change)}
              className="relative flex size-11 items-center justify-center rounded text-text-dim transition-colors hover:text-text-strong lg:size-[26px]"
            >
              <Icon name="undo" size={14} />
            </button>
          </li>
        );
      })}
    </ul>
  </section>
);
