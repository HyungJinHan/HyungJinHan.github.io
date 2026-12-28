"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ExplorerTool } from "@/components/editor/explorer-frame";
import { SIDE_PLACE, SideFrame } from "@/components/editor/side-frame";
import { SideEmpty, SideRow } from "@/components/editor/side-list";
import { Icon, MarkdownIcon } from "@/components/icons";
import { Collapse } from "@/components/ui/collapse";
import { Marked } from "@/components/ui/marked";
import { usePaged } from "@/components/ui/more";
import { useSearch } from "@/hooks/use-search";
import { termPath, type TermName } from "@/lib/posts/terms";
import { linesOf, type SearchResult } from "@/lib/search/match";
import { cn } from "@/lib/utils";
import { firstTerms, TERM_LABEL } from "./search-results";

type Scope = "all" | "post" | TermName["kind"];
const SCOPES: Record<Scope, string> = { all: "전체", post: "글", ...TERM_LABEL };
/** 글 하나에서 보이는 줄 */
const LINES = 3;
const NO_TERMS: TermName[] = [];
const NO_POSTS: SearchResult[] = [];

/** PC 왼쪽 칸의 검색. 글을 열어도 찾은 것이 그대로 남는다 */
export function SideSearch() {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [closed, setClosed] = useState(new Set<string>());
  const { status, results, terms: found, words, retry } = useSearch(query, Infinity);
  const isReady = status === "ready";
  const terms = !isReady || scope === "post" ? NO_TERMS : scope === "all" ? firstTerms(found) : found.filter(({ kind }) => kind === scope);
  const posts = scope === "all" || scope === "post" ? results : NO_POSTS;
  const name = `side-search:${scope}:${words.join(" ")}`;
  const pagedTerms = usePaged(terms, `${name}:terms`);
  const pagedPosts = usePaged(posts, name);

  // 왼쪽 칸에 보일 때마다 바로 칠 수 있게 한다
  useEffect(() => {
    input.current?.focus();
  }, []);

  const toggle = (url: string) =>
    setClosed((all) => {
      const next = new Set(all);
      if (!next.delete(url)) next.add(url);
      return next;
    });

  return (
    <SideFrame
      title={t("검색")}
      className={SIDE_PLACE}
      tools={<ExplorerTool icon="collapse" label={t("찾은 줄 모두 접기")} onClick={() => setClosed(new Set(posts.map(({ url }) => url)))} />}
      head={
        <div className="shrink-0 px-3 pb-2">
          <div className="flex h-7 items-center rounded border border-field-line bg-field pl-2 text-[13px] focus-within:border-accent">
            <input
              ref={input}
              type="text"
              aria-label={t("검색어")}
              placeholder={t("검색")}
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-text-strong outline-none placeholder:text-text-dim"
            />
            {query && (
              <button
                type="button"
                aria-label={t("검색어 지우기")}
                onClick={() => {
                  setQuery("");
                  input.current?.focus();
                }}
                className="flex size-[26px] shrink-0 items-center justify-center text-text-dim transition-colors hover:text-text-strong"
              >
                <Icon name="close" size={13} />
              </button>
            )}
          </div>
          <div role="group" aria-label={t("찾을 곳")} className="mt-1.5 flex flex-wrap gap-1">
            {(Object.keys(SCOPES) as Scope[]).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={scope === value}
                onClick={() => setScope(value)}
                className={cn("h-6 rounded px-2 text-xs transition-colors", scope === value ? "bg-selected text-text-strong" : "text-text-dim hover:bg-hover")}
              >
                {t(SCOPES[value])}
              </button>
            ))}
          </div>
          <p role="status" className="mt-2 px-1 text-xs text-text-dim empty:hidden">
            {isReady && (posts.length > 0 ? t("글 {{count}}개를 찾았습니다", { count: posts.length }) : terms.length > 0 && t("{{count}}개를 찾았습니다", { count: terms.length }))}
          </p>
        </div>
      }
    >
      {status === "loading" && <SideEmpty>{t("검색하는 중")}</SideEmpty>}
      {status === "failed" && (
        <SideEmpty>
          {t("글 목록을 불러오지 못했습니다.")}{" "}
          <button type="button" onClick={retry} className="text-link hover:underline">
            {t("다시 시도")}
          </button>
        </SideEmpty>
      )}
      {isReady && terms.length + posts.length === 0 && <SideEmpty>{t("찾은 것이 없습니다.")}</SideEmpty>}
      {pagedTerms.shown.map((term) => (
        <SideRow key={term.kind + term.name} href={termPath(term)} icon={<Icon name={term.kind} size={14} className="shrink-0 text-text-dim" />} count={term.count}>
          <Marked text={term.label} words={words} />
        </SideRow>
      ))}
      {pagedTerms.more}
      {terms.length > 0 && posts.length > 0 && <div className="mx-3 my-1.5 border-t" />}
      {pagedPosts.shown.map((post) => (
        <FoundPost key={post.url} post={post} words={words} isOpen={!closed.has(post.url)} onToggle={() => toggle(post.url)} />
      ))}
      {pagedPosts.more}
    </SideFrame>
  );
}

type FoundPostProps = { post: SearchResult; words: string[]; isOpen: boolean; onToggle: () => void };

/** 글 하나와 본문에서 찾은 줄 */
function FoundPost({ post: { url, title, text }, words, isOpen, onToggle }: FoundPostProps) {
  const { t } = useTranslation();
  const key = words.join(" ");
  const lines = useMemo(() => linesOf(text, key.split(" ")), [text, key]);
  return (
    <div className="text-[13px]">
      <div className="flex h-6 items-center pr-3 pl-2 transition-colors hover:bg-hover">
        {lines.length > 0 ? (
          <button type="button" aria-label={t("{{title}}에서 찾은 줄", { title })} aria-expanded={isOpen} onClick={onToggle} className="flex size-5 shrink-0 items-center justify-center">
            <Icon name="chevron" size={11} className={cn("text-text-dim transition-transform", isOpen && "rotate-90")} />
          </button>
        ) : (
          <span className="w-5 shrink-0" />
        )}
        <Link href={url} prefetch={false} title={title} className="flex h-6 min-w-0 flex-1 items-center gap-1.5">
          <MarkdownIcon />
          <span className="truncate text-text-strong">
            <Marked text={title} words={words} />
          </span>
        </Link>
        {lines.length > 0 && <span className="ml-1.5 min-w-[18px] shrink-0 rounded-full bg-selected px-1.5 text-center text-[11px] leading-[17px]">{lines.length}</span>}
      </div>
      <Collapse open={isOpen}>
        {lines.slice(0, LINES).map((line, index) => (
          <Link key={index} href={url} prefetch={false} className="block py-0.5 pr-3 pl-9 text-xs leading-5 text-text-dim transition-colors hover:bg-hover">
            <span className="block truncate">
              <Marked text={line} words={words} />
            </span>
          </Link>
        ))}
      </Collapse>
    </div>
  );
}
