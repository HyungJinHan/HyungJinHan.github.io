"use client";

import { useCallback, useEffect, useState } from "react";
import { ConnectionError } from "@/lib/admin/auth";
import { TokenRejectedError } from "@/lib/admin/github";
import { t } from "@/lib/i18n";

type Original<T> = { name: "loading" } | { name: "ready"; document: T } | { name: "failed"; message: string };
type Saved<T> = { id: string; sha?: string; savedAt: number; document: T };

type Options<T> = {
  id: string;
  /** 저장소에 있는 파일의 지문. 새로 쓰는 것에는 없다 */
  sha?: string;
  /** 새로 쓸 때 처음 내용 */
  blank?: T;
  draft?: Saved<T>;
  store: { all: () => Saved<T>[]; save: (item: Saved<T>) => void; remove: (id: string) => void };
  /** 저장소에서 읽는다. 내용을 알 수 없으면 까닭을 담아 오류를 낸다 */
  read: (token: string, sha: string) => Promise<T>;
  isSame: (a: T, b: T) => boolean;
  token: string;
  onExpire: () => void;
};

/** 고치는 것 하나. 쓰는 대로 저장하고, 원래 내용으로 돌아오면 저장한 것을 지운다. read 는 늘 같은 함수여야 한다 */
export function useDocument<T extends object>({ id, sha, blank, draft, store, read, isSame, token, onExpire }: Options<T>) {
  const [original, setOriginal] = useState<Original<T>>(!sha && blank ? { name: "ready", document: blank } : { name: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!sha) return;
    let stale = false;
    read(token, sha)
      .then((document) => !stale && setOriginal({ name: "ready", document }))
      .catch((error: Error) => {
        if (stale) return;
        // 새 토큰을 받으면 다시 읽어 이 문구는 사라진다
        if (error instanceof TokenRejectedError) {
          onExpire();
          return setOriginal({ name: "failed", message: t("로그인이 만료됐습니다.") });
        }
        const message = error instanceof ConnectionError ? t("GitHub에 연결하지 못했습니다.") : error.message;
        setOriginal({ name: "failed", message });
      });
    return () => {
      stale = true;
    };
  }, [sha, read, token, attempt, onExpire]);

  const saved = original.name === "ready" ? original.document : undefined;
  const document = draft?.document ?? saved;

  const update = useCallback(
    (change: Partial<T>) => {
      // 사진을 줄이는 사이에 다른 칸을 고쳤을 수 있어, 화면이 기억하는 것이 아니라 방금 저장한 것에 더한다
      const latest = store.all().find((item) => item.id === id);
      const document = latest?.document ?? saved;
      if (!document) return;
      const next = { ...document, ...change };
      if (saved && isSame(next, saved)) store.remove(id);
      else store.save({ id, sha: latest ? latest.sha : sha, savedAt: Date.now(), document: next });
    },
    [saved, id, sha, store, isSame],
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
