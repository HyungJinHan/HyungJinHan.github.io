"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useNearScreen } from "@/hooks/use-near-screen";
import type { SamplesChange, VisibilityChange } from "@/lib/admin/changes";
import { toDeletion } from "@/lib/admin/discard";
import { editPath } from "@/lib/admin/route";
import type { PostStatus } from "@/lib/admin/posts";
import type { Row } from "@/lib/admin/rows";
import { cn } from "@/lib/utils";
import { buttonStyle } from "@/components/ui/button";
import { ChangedDot } from "./changed-dot";
import { ConfirmDialog, type Confirm } from "./confirm-dialog";
import { LIST, PAGE, ROW, TOOLS } from "./post-list-style";
import { Samples } from "./samples";

const FILTERS: { label: string; status?: PostStatus }[] = [
  { label: "전체" },
  { label: "공개", status: "published" },
  { label: "비공개", status: "private" },
];

type PostListProps = { rows: Row[]; samples: Row[]; removedSamples?: SamplesChange; visibility?: VisibilityChange; onNew: () => void };

export function PostList({ rows, samples, removedSamples, visibility, onNew }: PostListProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<PostStatus>();
  const [count, setCount] = useState(PAGE);
  const [deleting, setDeleting] = useState<Confirm | null>(null);
  const word = query.trim().toLowerCase();
  const found = rows.filter(
    (row) => (!status || row.status === status) && `${row.title}\n${row.categories.at(-1) ?? ""}`.toLowerCase().includes(word),
  );
  return (
    <div className={LIST}>
      <PostListHead onNew={onNew} />
      <div className={TOOLS}>
        <div role="group" aria-label={t("상태로 거르기")} className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
          {FILTERS.map((filter) => (
            <button
              key={filter.label}
              type="button"
              aria-pressed={status === filter.status}
              onClick={() => {
                setStatus(filter.status);
                setCount(PAGE);
              }}
              className="h-10 shrink-0 rounded border border-field-line px-3 text-sm transition-colors hover:bg-hover aria-pressed:bg-selected aria-pressed:text-text-strong lg:h-8"
            >
              {t(filter.label)}{" "}
              <span className="text-text-dim tabular-nums">
                {filter.status ? rows.filter((row) => row.status === filter.status).length : rows.length}
              </span>
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label={t("글 찾기")}
          placeholder={t("제목이나 카테고리로 찾기")}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setCount(PAGE);
          }}
          className="h-11 w-full rounded border border-field-line bg-field px-3 text-base outline-none placeholder:text-text-dim focus:border-accent lg:h-8 lg:w-[300px] lg:text-sm"
        />
      </div>
      <Samples rows={rows} samples={samples} removed={removedSamples} visibility={visibility} isPrivateList={status === "private"} onAsk={setDeleting} />
      {rows.length > 0 && <PostListColumns />}
      <ul>
        {found.slice(0, count).map((row) => (
          <PostRow key={row.id} row={row} onDelete={() => setDeleting(toDeletion(row))} />
        ))}
      </ul>
      {count < found.length && <More key={count} onNear={() => setCount(count + PAGE)} />}
      {rows.length === 0 && (
        <div className="flex flex-col items-center gap-4 border-t px-4 py-16 text-[15px] text-text-dim lg:py-22">
          {t("아직 쓴 글이 없습니다.")}
          <button type="button" onClick={onNew} className={buttonStyle()}>
            <Icon name="plus" size={16} />{t("첫 글 쓰기")}
          </button>
        </div>
      )}
      {rows.length > 0 && found.length === 0 && <p className="py-12 text-center text-[15px] text-text-dim">{t("조건에 맞는 글이 없습니다.")}</p>}
      <ConfirmDialog confirm={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}

/** 목록의 끝에 가까워지면 다음 글을 이어 그린다 */
function More({ onNear }: { onNear: () => void }) {
  const end = useRef<HTMLDivElement>(null);
  const near = useNearScreen(end);
  const show = useEffectEvent(onNear);
  useEffect(() => {
    if (near) show();
  }, [near]);
  return <div ref={end} aria-hidden="true" className="h-px" />;
}

const ACTION = "relative flex items-center justify-center text-text-dim transition-colors hover:text-text-strong";

function PostRow({ row: { id, title, categories, date, status, writing, changed }, onDelete }: { row: Row; onDelete: () => void }) {
  const { t } = useTranslation();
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
            {isPrivate ? t("비공개") : t("공개")}
            {writing && <span className="text-link">{t("· 작성 중")}</span>}
          </span>
          <span className="truncate lg:order-1">{categories.at(-1)}</span>
          <span className="shrink-0 tabular-nums lg:order-2">{date}</span>
        </span>
        <span aria-hidden="true" className="hidden lg:order-4 lg:block" />
      </div>
      <div className="flex shrink-0 gap-1 lg:absolute lg:right-3">
        <a href={editPath(id)} aria-label={t("{{title}} 수정", { title })} title={t("수정")} className={cn(ACTION, "hidden size-8 lg:flex")}>
          <Icon name="pen" size={16} />
        </a>
        <button type="button" aria-label={t("{{title}} 삭제", { title })} title={t("삭제")} onClick={onDelete} className={cn(ACTION, "size-[52px] lg:size-8")}>
          <Icon name="trash" size={16} />
        </button>
      </div>
    </li>
  );
}

export const PostListHead = ({ onNew }: { onNew?: () => void }) => {
  const { t } = useTranslation();
  return (
    <div className="mb-[18px] hidden items-center justify-between lg:flex">
      <h1 className="text-[28px] font-medium text-heading">{t("글 목록")}</h1>
      {onNew && (
        <button type="button" onClick={onNew} className={buttonStyle()}>
          <Icon name="plus" size={16} />{t("새 글 쓰기")}
        </button>
      )}
    </div>
  );
};

export const PostListColumns = () => {
  const { t } = useTranslation();
  return (
    <div aria-hidden="true" className={cn(ROW, "hidden h-[34px] text-[13px] text-text-dim")}>
      <span>{t("제목")}</span>
      <span>{t("카테고리")}</span>
      <span>{t("게시일")}</span>
      <span>{t("상태")}</span>
      <span />
    </div>
  );
};
