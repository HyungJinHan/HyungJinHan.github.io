"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Marked } from "@/components/ui/marked";
import { useBodies } from "@/hooks/use-bodies";
import { useNearScreen } from "@/hooks/use-near-screen";
import type { SamplesChange, VisibilityChange } from "@/lib/admin/changes";
import { toDeletion } from "@/lib/admin/discard";
import { excerptOfSource } from "@/lib/search/match";
import { findAll } from "@/lib/search/find";
import type { Draft } from "@/lib/admin/drafts";
import { editPath, findPath } from "@/lib/admin/route";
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

type PostListProps = { rows: Row[]; samples: Row[]; removedSamples?: SamplesChange; visibility?: VisibilityChange; drafts: Draft[]; token: string; onNew: () => void; onStarter?: () => void; onExpire: () => void };

export function PostList({ rows, samples, removedSamples, visibility, drafts, token, onNew, onStarter, onExpire }: PostListProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<PostStatus>();
  const [count, setCount] = useState(PAGE);
  const [deleting, setDeleting] = useState<Confirm | null>(null);
  const word = query.trim().toLowerCase();
  const written = new Map(drafts.map(({ id, document }) => [id, document.body]));
  const bodies = useBodies({ shas: rows.flatMap(({ id, sha }) => (sha && !written.has(id) ? [sha] : [])), isOn: word !== "", token, onExpire });
  const bodyOf = ({ id, sha }: Row) => written.get(id) ?? (sha && bodies.read(sha)) ?? "";
  const found = rows.filter(
    (row) => (!status || row.status === status) && (!word || `${row.title}\n${row.categories.at(-1) ?? ""}\n${bodyOf(row)}`.toLowerCase().includes(word)),
  );
  return (
    <div className={LIST}>
      <PostListHead onNew={onNew} onStarter={onStarter} />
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
          placeholder={t("제목, 카테고리, 본문으로 찾기")}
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
          <PostRow key={row.id} row={row} word={word} body={word && bodyOf(row)} onDelete={() => setDeleting(toDeletion(row))} />
        ))}
      </ul>
      {count < found.length && <More key={count} onNear={() => setCount(count + PAGE)} />}
      {bodies.status === "loading" && (
        <p role="status" className="border-t px-4 py-4 text-sm text-text-dim lg:px-3">
          {t("본문에서 찾는 중…")}
        </p>
      )}
      {bodies.status === "failed" && (
        <p role="alert" className="flex flex-wrap items-center gap-x-3 border-t px-4 py-2 text-sm text-text-dim lg:px-3">
          {t("본문을 다 읽지 못해 찾지 못한 글이 있을 수 있습니다.")}
          <button type="button" onClick={bodies.retry} className="h-11 text-link hover:underline lg:h-8">
            {t("다시 시도")}
          </button>
        </p>
      )}
      {rows.length === 0 && (
        <div className="flex flex-col items-center gap-4 border-t px-4 py-16 text-[15px] text-text-dim lg:py-22">
          {t("아직 쓴 글이 없습니다.")}
          <button type="button" onClick={onNew} className={buttonStyle()}>
            <Icon name="plus" size={16} />{t("첫 글 쓰기")}
          </button>
        </div>
      )}
      {rows.length > 0 && found.length === 0 && bodies.status === "ready" && <p className="py-12 text-center text-[15px] text-text-dim">{t("조건에 맞는 글이 없습니다.")}</p>}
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

type PostRowProps = { row: Row; /** 찾는 말. 소문자 */ word: string; body: string; onDelete: () => void };

function PostRow({ row: { id, title, categories, date, status, writing, changed }, word, body, onDelete }: PostRowProps) {
  const { t } = useTranslation();
  const isPrivate = status === "private";
  const count = findAll(body, word).length;
  const path = count ? findPath(id, word) : editPath(id);
  /** 본문에서 찾은 줄이 제목 아래에 있으면 나머지 칸은 두 줄의 가운데에 둔다 */
  const cell = count > 0 && "lg:row-span-2";
  return (
    <li className="relative flex items-center border-t transition-colors hover:bg-hover">
      <div className={cn(ROW, "min-w-0 flex-1 px-4 py-[11px] lg:h-11 lg:py-0", count > 0 && "lg:h-[62px] lg:content-center lg:gap-y-0")}>
        {/* 줄 어디를 눌러도 열린다 */}
        <a
          href={path}
          className={cn(
            "flex items-center gap-2 after:absolute after:inset-0 lg:text-[15px]",
            isPrivate ? "text-text-dim" : "text-text-strong",
          )}
        >
          <span className="lg:truncate">
            <Marked text={title} words={word} />
          </span>
          {changed && <ChangedDot />}
        </a>
        <span className="mt-0.5 flex gap-2.5 text-[13px] text-text-dim lg:contents lg:text-sm">
          <span className={cn("flex shrink-0 items-center gap-[5px] lg:order-3", cell)}>
            {isPrivate && <Icon name="lock" size={14} />}
            {isPrivate ? t("비공개") : t("공개")}
            {writing && <span className="text-link">{t("· 작성 중")}</span>}
          </span>
          <span className={cn("truncate lg:order-1", cell)}>
            <Marked text={categories.at(-1) ?? ""} words={word} />
          </span>
          <span className={cn("shrink-0 tabular-nums lg:order-2", cell)}>{date}</span>
        </span>
        <span aria-hidden="true" className={cn("hidden lg:order-4 lg:block", cell)} />
        {count > 0 && (
          <span className="mt-1 flex items-baseline gap-2.5 text-[13px] text-text-dim lg:order-5 lg:mt-px">
            <span className="truncate">
              <Marked text={excerptOfSource(body, word)} words={word} />
            </span>
            {count > 1 && <span className="shrink-0 tabular-nums">{t("{{count}}곳", { count })}</span>}
          </span>
        )}
      </div>
      <div className="flex shrink-0 gap-1 lg:absolute lg:right-3">
        <a href={path} aria-label={t("{{title}} 수정", { title })} title={t("수정")} className={cn(ACTION, "hidden size-8 lg:flex")}>
          <Icon name="pen" size={16} />
        </a>
        <button type="button" aria-label={t("{{title}} 삭제", { title })} title={t("삭제")} onClick={onDelete} className={cn(ACTION, "size-[52px] lg:size-8")}>
          <Icon name="trash" size={16} />
        </button>
      </div>
    </li>
  );
}

export const PostListHead = ({ onNew, onStarter }: { onNew?: () => void; onStarter?: () => void }) => {
  const { t } = useTranslation();
  return (
    <div className="mb-[18px] hidden items-center justify-between lg:flex">
      <h1 className="flex-1 text-[28px] font-medium text-heading">{t("글 목록")}</h1>
      {onStarter && (
        <button type="button" onClick={onStarter} className={cn(buttonStyle("outline"), "mr-2")}>
          {t("틀 만들기")}
        </button>
      )}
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
