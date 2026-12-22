"use client";

import { useCallback, useEffect, useState } from "react";
import { ConnectionError } from "@/lib/admin/auth";
import { readFile, TokenRejectedError } from "@/lib/admin/github";

type Original<T> = { name: "loading" } | { name: "ready"; document: T } | { name: "failed"; message: string };
type Saved<T> = { id: string; sha?: string; savedAt: number; document: T };

type Options<T> = {
  id: string;
  /** 저장소에 있는 파일의 지문. 새로 쓰는 것에는 없다 */
  sha?: string;
  /** 새로 쓸 때 처음 내용 */
  blank?: T;
  draft?: Saved<T>;
  store: { save: (item: Saved<T>) => void; remove: (id: string) => void };
  /** 파일 내용을 읽는다. 읽을 수 없으면 까닭을 담아 오류를 낸다 */
  parse: (source: string) => T;
  isSame: (a: T, b: T) => boolean;
  token: string;
  onExpire: () => void;
};

/** 고치는 것 하나. 쓰는 대로 저장하고, 원래 내용으로 돌아오면 저장한 것을 지운다. parse 는 늘 같은 함수여야 한다 */
export function useDocument<T extends object>({ id, sha, blank, draft, store, parse, isSame, token, onExpire }: Options<T>) {
  const [original, setOriginal] = useState<Original<T>>(!sha && blank ? { name: "ready", document: blank } : { name: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!sha) return;
    let stale = false;
    readFile(token, sha)
      .then(parse)
      .then((document) => !stale && setOriginal({ name: "ready", document }))
      .catch((error: Error) => {
        if (stale) return;
        // 새 토큰을 받으면 다시 읽어 이 문구는 사라진다
        if (error instanceof TokenRejectedError) {
          onExpire();
          return setOriginal({ name: "failed", message: "로그인이 만료됐습니다." });
        }
        const message = error instanceof ConnectionError ? "GitHub에 연결하지 못했습니다." : error.message;
        setOriginal({ name: "failed", message });
      });
    return () => {
      stale = true;
    };
  }, [sha, parse, token, attempt, onExpire]);

  const saved = original.name === "ready" ? original.document : undefined;
  const document = draft?.document ?? saved;
  const baseSha = draft?.sha ?? sha;

  const update = useCallback(
    (change: Partial<T>) => {
      if (!document) return;
      const next = { ...document, ...change };
      if (saved && isSame(next, saved)) store.remove(id);
      else store.save({ id, sha: baseSha, savedAt: Date.now(), document: next });
    },
    [document, saved, id, baseSha, store, isSame],
  );

  return {
    document,
    update,
    changed: draft !== undefined,
    failure: original.name === "failed" ? original.message : null,
    retry: () => {
      setOriginal({ name: "loading" });
      setAttempt(attempt + 1);
    },
  };
}
