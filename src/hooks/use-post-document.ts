"use client";

import { useCallback, useEffect, useState } from "react";
import { ConnectionError } from "@/lib/admin/auth";
import { BLANK, isSame, toDocument, type PostDocument } from "@/lib/admin/document";
import { draftStore } from "@/lib/admin/drafts";
import { readFile, TokenRejectedError } from "@/lib/admin/github";
import type { Target } from "@/lib/admin/rows";
import { parseFileName } from "@/lib/posts/file-name";

type Original = { name: "loading" } | { name: "ready"; document: PostDocument } | { name: "failed"; message: string };

type Options = { target: Target; token: string; onExpire: () => void };

/** 고치는 글 하나. 쓰는 대로 저장하고, 원래 내용으로 돌아오면 저장한 것을 지운다 */
export function usePostDocument({ target: { id, post, draft }, token, onExpire }: Options) {
  const [original, setOriginal] = useState<Original>(post ? { name: "loading" } : { name: "ready", document: BLANK });
  const [attempt, setAttempt] = useState(0);
  const file = post?.file;
  const sha = post?.sha;

  useEffect(() => {
    if (!file || !sha) return;
    let stale = false;
    readFile(token, sha)
      .then((source) => toDocument(source, parseFileName(file)!.slug))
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
  }, [file, sha, token, attempt, onExpire]);

  const saved = original.name === "ready" ? original.document : undefined;
  const document = draft?.document ?? saved;
  const baseSha = draft?.sha ?? sha;

  const update = useCallback(
    (change: Partial<PostDocument>) => {
      if (!document) return;
      const next = { ...document, ...change };
      if (saved && isSame(next, saved)) draftStore.remove(id);
      else draftStore.save({ id, sha: baseSha, savedAt: Date.now(), document: next });
    },
    [document, saved, id, baseSha],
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
