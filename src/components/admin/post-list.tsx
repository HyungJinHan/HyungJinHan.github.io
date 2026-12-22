"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import type { ManagedPost, PostStatus } from "@/lib/admin/posts";
import { cn } from "@/lib/utils";
import { LIST, ROW, TOOLS } from "./post-list-style";

const FILTERS: { label: string; status?: PostStatus }[] = [
  { label: "전체" },
  { label: "발행됨", status: "published" },
  { label: "비공개", status: "private" },
];

export function PostList({ posts }: { posts: ManagedPost[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<PostStatus>();
  const word = query.trim().toLowerCase();
  const rows = posts.filter(
    (post) => (!status || post.status === status) && `${post.title}\n${post.category}`.toLowerCase().includes(word),
  );
  return (
    <div className={LIST}>
      <PostListHead />
      <div className={TOOLS}>
        <div role="group" aria-label="상태로 거르기" className="flex gap-1.5">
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
                {filter.status ? posts.filter((post) => post.status === filter.status).length : posts.length}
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
        {rows.map((post) => (
          <PostRow key={post.file} post={post} />
        ))}
      </ul>
      {rows.length === 0 && <p className="py-12 text-center text-[15px] text-text-dim">조건에 맞는 글이 없습니다.</p>}
    </div>
  );
}

function PostRow({ post: { title, category, date, url, status } }: { post: ManagedPost }) {
  const isPrivate = status === "private";
  return (
    <li className={cn(ROW, "border-t px-4 py-[11px] transition-colors hover:bg-hover lg:h-11 lg:py-0")}>
      <span className={cn("block lg:truncate lg:text-[15px]", isPrivate ? "text-text-dim" : "text-text-strong")}>
        {isPrivate ? (
          title
        ) : (
          <a href={url} target="_blank" rel="noopener">
            {title}
          </a>
        )}
      </span>
      <span className="mt-0.5 flex gap-2.5 text-[13px] text-text-dim lg:contents lg:text-sm">
        <span className="flex shrink-0 items-center gap-[5px] lg:order-3">
          {isPrivate && <Icon name="lock" size={14} />}
          {isPrivate ? "비공개" : "발행됨"}
        </span>
        <span className="truncate lg:order-1">{category}</span>
        <span className="shrink-0 tabular-nums lg:order-2">{date}</span>
      </span>
    </li>
  );
}

export const PostListHead = () => (
  <h1 className="mb-[18px] hidden text-[28px] font-medium text-heading lg:block">글 목록</h1>
);

export const PostListColumns = () => (
  <div aria-hidden="true" className={cn(ROW, "hidden h-[34px] text-[13px] text-text-dim")}>
    <span>제목</span>
    <span>카테고리</span>
    <span>게시일</span>
    <span>상태</span>
  </div>
);
