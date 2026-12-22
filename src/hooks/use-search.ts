"use client";

import { useEffect, useMemo, useState } from "react";
import { search, toWords, type SearchItem } from "@/lib/search/match";

let request: Promise<SearchItem[]> | undefined;

/** 글 목록은 처음 열 때 한 번만 받는다. 실패하면 다음에 다시 받는다 */
function loadItems() {
  request ??= fetch("/search.json")
    .then((response) => {
      if (!response.ok) throw new Error(`search.json ${response.status}`);
      return response.json() as Promise<SearchItem[]>;
    })
    .catch((error) => {
      request = undefined;
      throw error;
    });
  return request;
}

export function useSearch(query: string) {
  const [items, setItems] = useState<SearchItem[]>();
  const [failed, setFailed] = useState(false);
  const load = () => {
    loadItems().then(
      (loaded) => {
        setItems(loaded);
        setFailed(false);
      },
      () => setFailed(true),
    );
  };
  useEffect(load, []);
  const results = useMemo(() => (items ? search(items, query) : []), [items, query]);
  const idle = toWords(query).length === 0;
  const status = idle ? "idle" : items ? "ready" : failed ? "failed" : "loading";
  return { status, results, retry: load } as const;
}
