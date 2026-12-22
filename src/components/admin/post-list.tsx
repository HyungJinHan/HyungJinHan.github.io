"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { editPath } from "@/lib/admin/route";
import type { PostStatus } from "@/lib/admin/posts";
import type { Row } from "@/lib/admin/rows";
import { cn } from "@/lib/utils";
import { buttonStyle } from "@/components/ui/button";
import { ChangedDot } from "./changed-dot";
import { DeleteDialog } from "./delete-dialog";
import { LIST, ROW, TOOLS } from "./post-list-style";

const FILTERS: { label: string; status?: PostStatus }[] = [
  { label: "전체" },
  { label: "발행됨", status: "published" },
  { label: "비공개", status: "private" },
];

export function PostList({ rows, onNew }: { rows: Row[]; onNew: () => void }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<PostStatus>();
  const [deleting, setDeleting] = useState<Row | null>(null);
  const word = query.trim().toLowerCase();
  const found = rows.filter(
    (row) => (!status || row.status === status) && `${row.title}\n${row.categories.at(-1) ?? ""}`.toLowerCase().includes(word),
  );
  return (
    <div className={LIST}>
      <PostListHead onNew={onNew} />
      <div className={TOOLS}>
        <div role="group" aria-label="상태로 거르기" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
          {FILTERS.map((filter) => (
            <button
              key={filter.label}
              type="button"
              aria-pressed={status === filter.status}
              onClick={() => setStatus(filter.status)}
              className="h-10 shrink-0 rounded border border-field-line px-3 text-sm transition-colors hover:bg-hover aria-pressed:bg-selected aria-pressed:text-text-strong lg:h-8"
            >
              {filter.label}{" "}
              <span className="text-text-dim tabular-nums">
                {filter.status ? rows.filter((row) => row.status === filter.status).length : rows.length}
              </span>
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label="글 찾기"
          placeholder="제목이나 카테고리로 찾기"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 w-full rounded border border-field-line bg-field px-3 text-base outline-none placeholder:text-text-dim focus:border-accent lg:h-8 lg:w-[300px] lg:text-sm"
        />
      </div>
      <PostListColumns />
      <ul>
        {found.map((row) => (
          <PostRow key={row.id} row={row} onDelete={() => setDeleting(row)} />
        ))}
      </ul>
      {found.length === 0 && <p className="py-12 text-center text-[15px] text-text-dim">조건에 맞는 글이 없습니다.</p>}
      <DeleteDialog row={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}

const ACTION = "relative flex items-center justify-center text-text-dim transition-colors hover:text-text-strong";

function PostRow({ row: { id, title, categories, date, status, writing, changed, isLocal }, onDelete }: { row: Row; onDelete: () => void }) {
  const isPrivate = status === "private";
  return (
    <li className="relative flex items-center border-t transition-colors hover:bg-hover">
      <div className={cn(ROW, "min-w-0 flex-1 px-4 py-[11px] lg:h-11 lg:py-0")}>
        {/* 줄 어디를 눌러도 열린다 */}
        <a
          href={editPath(id)}
          className={cn(
            "flex items-center gap-2 after:absolute after:inset-0 lg:text-[15px]",
            isPrivate ? "text-text-dim" : "text-text-strong",
          )}
        >
          <span className="lg:truncate">{title}</span>
          {changed && <ChangedDot />}
        </a>
        <span className="mt-0.5 flex gap-2.5 text-[13px] text-text-dim lg:contents lg:text-sm">
          <span className="flex shrink-0 items-center gap-[5px] lg:order-3">
            {isPrivate && <Icon name="lock" size={14} />}
            {isPrivate ? "비공개" : "발행됨"}
            {writing && <span className="text-link">· 작성 중</span>}
          </span>
          <span className="truncate lg:order-1">{categories.at(-1)}</span>
          <span className="shrink-0 tabular-nums lg:order-2">{date}</span>
        </span>
        <span aria-hidden="true" className="hidden lg:order-4 lg:block" />
      </div>
      <div className="flex shrink-0 gap-1 lg:absolute lg:right-3">
        <a href={editPath(id)} aria-label={`${title} 수정`} title="수정" className={cn(ACTION, "hidden size-8 lg:flex")}>
          <Icon name="pen" size={16} />
        </a>
        {/* GitHub 에 있는 글은 발행 기능이 생긴 뒤에 지울 수 있다 */}
        {isLocal ? (
          <button type="button" aria-label={`${title} 삭제`} title="삭제" onClick={onDelete} className={cn(ACTION, "size-[52px] lg:size-8")}>
            <Icon name="trash" size={16} />
          </button>
        ) : (
          <span className="hidden size-8 lg:block" />
        )}
      </div>
    </li>
  );
}

export const PostListHead = ({ onNew }: { onNew?: () => void }) => (
  <div className="mb-[18px] hidden items-center justify-between lg:flex">
    <h1 className="text-[28px] font-medium text-heading">글 목록</h1>
    {onNew && (
      <button type="button" onClick={onNew} className={buttonStyle()}>
        <Icon name="plus" size={16} />새 글 쓰기
      </button>
    )}
  </div>
);

export const PostListColumns = () => (
  <div aria-hidden="true" className={cn(ROW, "hidden h-[34px] text-[13px] text-text-dim")}>
    <span>제목</span>
    <span>카테고리</span>
    <span>게시일</span>
    <span>상태</span>
    <span />
  </div>
);
