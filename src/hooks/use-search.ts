"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { withBase } from "@/config/base-path";
import { defaultLanguage } from "@/lib/i18n";
import { findTerms } from "@/lib/posts/terms";
import { search, toWords, type SearchItem } from "@/lib/search/match";
import { useTerms } from "./use-terms";

const requests = new Map<string, Promise<SearchItem[]>>();

/** 글 목록은 언어마다 처음 열 때 한 번만 받는다. 실패하면 다음에 다시 받는다 */
function loadItems(language: string) {
  const saved = requests.get(language);
  if (saved) return saved;
  const request = fetch(withBase(language === defaultLanguage ? "/search.json" : `/${language}/search.json`))
    .then((response) => {
      if (!response.ok) throw new Error(`search.json ${response.status}`);
      return response.json() as Promise<SearchItem[]>;
    })
    .catch((error) => {
      requests.delete(language);
      throw error;
    });
  requests.set(language, request);
  return request;
}

/** limit 이 없으면 앞의 몇 개만 찾는다 */
export function useSearch(query: string, limit?: number) {
  const { language } = useTranslation().i18n;
  const [items, setItems] = useState<SearchItem[]>();
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    loadItems(language).then(
      (loaded) => {
        setItems(loaded);
        setFailed(false);
      },
      () => setFailed(true),
    );
  }, [language]);
  useEffect(load, [load]);
  const results = useMemo(() => (items ? search(items, query, limit) : []), [items, query, limit]);
  const words = toWords(query);
  const terms = findTerms(useTerms(), words);
  const status = words.length === 0 ? "idle" : items ? "ready" : failed ? "failed" : "loading";
  return { status, results, terms, words, retry: load } as const;
}
