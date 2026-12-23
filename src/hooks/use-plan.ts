"use client";

import { useCallback, useEffect, useState } from "react";
import { usePhotos } from "./use-photos";
import { ConnectionError } from "@/lib/admin/auth";
import { findBlanks, type Blank } from "@/lib/admin/blanks";
import { savedFile, type Change } from "@/lib/admin/changes";
import { findProblems } from "@/lib/admin/check";
import { TokenRejectedError, type RepoFile } from "@/lib/admin/github";
import { makePlan } from "@/lib/admin/plan";
import type { ManagedPost } from "@/lib/admin/posts";

export type Checked = { change: Change; before: string; after: string; problems: string[]; blanks: Blank[] };
type Options = { change?: Change; posts: ManagedPost[]; token: string; refresh: (token: string) => Promise<RepoFile[]>; onExpire: () => void };

/** 올리면 무엇이 달라지는지와 올려도 되는지. 화면을 열 때마다 저장소를 새로 읽어 그 사이 바뀐 것을 알아챈다 */
export function usePlan({ change, posts, token, refresh, onExpire }: Options) {
  const [files, setFiles] = useState<RepoFile[]>();
  const [checked, setChecked] = useState<Checked>();
  const [failure, setFailure] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const photos = usePhotos();

  const fail = useCallback(
    (error: Error) => {
      if (error instanceof TokenRejectedError) onExpire();
      setFailure(
        error instanceof TokenRejectedError ? "로그인이 만료됐습니다." : error instanceof ConnectionError ? "GitHub에 연결하지 못했습니다." : error.message,
      );
    },
    [onExpire],
  );

  useEffect(() => {
    let stale = false;
    refresh(token).then(
      (found) => {
        if (stale) return;
        setFailure(undefined);
        setFiles(found);
      },
      (error) => !stale && fail(error),
    );
    return () => {
      stale = true;
    };
  }, [token, refresh, attempt, fail]);

  // 목록은 그릴 때마다 새로 만들어진다. 내용이 바뀌었을 때만 다시 확인한다
  const key = change && JSON.stringify([change.id, change.kind, savedFile(change)?.sha, change.kind === "delete" || change.draft.savedAt]);
  useEffect(() => {
    if (!files || !change) return;
    let stale = false;
    makePlan(change, { files, posts, photos }, token)
      .then(async (plan) => ({
        change,
        before: plan.before,
        after: plan.after,
        problems: await findProblems(plan, change.post, files, posts),
        blanks: plan.post ? findBlanks(plan.post.document) : [],
      }))
      .then(
        (next) => {
          if (stale) return;
          setFailure(undefined);
          setChecked(next);
        },
        (error) => !stale && fail(error),
      );
    return () => {
      stale = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- change 대신 key 를 본다
  }, [key, files, posts, photos, token, fail]);

  return {
    /** 다른 글을 고른 직후에는 앞 글의 것이라 쓰지 않는다 */
    checked: checked?.change.id === change?.id && checked?.change.kind === change?.kind ? checked : undefined,
    failure,
    retry: () => {
      setFailure(undefined);
      setAttempt(attempt + 1);
    },
  };
}
