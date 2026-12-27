"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { site } from "@/config/site";
import { useSearch } from "@/hooks/use-search";
import { SearchEmpty, SearchFailed, SearchLoading } from "./search-states";
import { firstTerms, SearchResults } from "./search-results";

type SearchBoxProps = { popularTags: string[]; onClose: () => void };

export function SearchBox({ popularTags, onClose }: SearchBoxProps) {
  const { t } = useTranslation();
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const { status, results, terms: found, words, retry } = useSearch(query);
  const terms = status === "ready" ? firstTerms(found) : [];
  const total = terms.length + results.length;
  const optionId = (index: number) => `${listId}-${index}`;

  const change = (value: string) => {
    setQuery(value);
    setActive(0);
    list.current?.scrollTo({ top: 0 });
  };

  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing || total === 0) return;
    if (event.key === "ArrowDown") setActive((active + 1) % total);
    else if (event.key === "ArrowUp") setActive((active - 1 + total) % total);
    else if (event.key === "Enter") {
      document.getElementById(optionId(active))?.click();
    } else return;
    event.preventDefault();
  };

  const clear = () => {
    if (!query) return onClose();
    change("");
    input.current?.focus();
  };

  return (
    <>
      <div className="flex shrink-0 items-center gap-3 border-b bg-shell px-3 pt-[env(safe-area-inset-top)] lg:mx-auto lg:h-title lg:w-xl lg:border-0 lg:bg-transparent lg:p-0">
        <div className="my-1.5 flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md border border-accent bg-field px-2.5 text-text-strong lg:my-0 lg:h-[26px] lg:text-[13px]">
          <Icon name="search" size={14} className="shrink-0 text-text-dim" />
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-label={t("검색어")}
            aria-autocomplete="list"
            aria-expanded={total > 0}
            aria-controls={listId}
            aria-activedescendant={total > 0 ? optionId(active) : undefined}
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={t("{{title}} 검색", { title: site.title })}
            value={query}
            onChange={(event) => change(event.target.value)}
            onKeyDown={onKeyDown}
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-text-dim"
          />
          <button
            type="button"
            aria-label={query ? t("검색어 지우기") : t("검색 닫기")}
            onClick={clear}
            className="-mr-2.5 flex size-9 items-center justify-center lg:size-[26px]"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
        <button type="button" onClick={onClose} className="h-11 shrink-0 text-[15px] text-link lg:hidden">
          {t("취소")}
        </button>
      </div>
      {status !== "idle" && (
        <div
          ref={list}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-[18px] py-2 lg:mt-1 lg:max-h-[min(560px,calc(100dvh-80px))] lg:rounded-lg lg:border lg:bg-widget lg:p-2 lg:shadow-[0_0_16px_rgb(0_0_0/.4)]"
        >
          {status === "loading" && <SearchLoading />}
          {status === "failed" && <SearchFailed onRetry={retry} />}
          {status === "ready" && total === 0 && (
            <SearchEmpty query={query.trim()} tags={popularTags} onNavigate={onClose} />
          )}
          {total > 0 && (
            <SearchResults
              id={listId}
              terms={terms}
              results={results}
              words={words}
              active={active}
              optionId={optionId}
              onActive={setActive}
              onNavigate={onClose}
            />
          )}
        </div>
      )}
      <p role="status" className="sr-only">
        {status === "ready" && t("글 {{count}}개를 찾았습니다", { count: results.length })}
      </p>
    </>
  );
}
