"use client";

import { useState } from "react";

/** 배포된 블로그가 아는 글의 정보 */
export type KnownPost = { file: string; title: string; category: string; date: string; url: string };

const GRID = "lg:grid lg:grid-cols-[1fr_200px_110px_90px] lg:items-center lg:gap-4 lg:px-3";

export function PostList({ posts }: { posts: KnownPost[] }) {
  const [query, setQuery] = useState("");
  const word = query.trim().toLowerCase();
  const rows = posts.filter(({ title, category }) => `${title}\n${category}`.toLowerCase().includes(word));
  return (
    <div className="lg:px-9 lg:pt-[26px] lg:pb-8">
      <h1 className="mb-[18px] hidden text-[28px] font-medium text-heading lg:block">글 목록</h1>
      <div className="px-4 pt-3.5 pb-3 lg:mb-3.5 lg:flex lg:justify-end lg:p-0">
        <input
          type="search"
          aria-label="글 찾기"
          placeholder="제목이나 카테고리로 찾기"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 w-full rounded border border-field-line bg-field px-3 text-base outline-none placeholder:text-text-dim focus:border-accent lg:h-8 lg:w-[300px] lg:text-sm"
        />
      </div>
      <div aria-hidden="true" className={`hidden h-[34px] text-[13px] text-text-dim ${GRID}`}>
        <span>제목</span>
        <span>카테고리</span>
        <span>게시일</span>
        <span>상태</span>
      </div>
      <ul>
        {rows.map(({ file, title, category, date, url }) => (
          <li key={file} className={`border-t px-4 py-[11px] transition-colors hover:bg-hover lg:h-11 lg:py-0 ${GRID}`}>
            <span className="block truncate text-text-strong lg:text-[15px]">
              <a href={url} target="_blank" rel="noopener">
                {title}
              </a>
            </span>
            <span className="mt-0.5 flex gap-2.5 text-[13px] text-text-dim lg:contents lg:text-sm">
              <span className="truncate lg:order-1">{category}</span>
              <span className="tabular-nums lg:order-2">{date}</span>
              <span className="order-first lg:order-3">발행됨</span>
            </span>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="py-12 text-center text-[15px] text-text-dim">조건에 맞는 글이 없습니다.</p>}
    </div>
  );
}
