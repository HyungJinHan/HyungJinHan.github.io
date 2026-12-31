"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { ConnectionError } from "@/lib/admin/auth";
import { readCommit, RequestError, TokenRejectedError, type CommitDetail } from "@/lib/admin/github";
import { t } from "@/lib/i18n";

type Options = { sha: string; /** 바뀐 파일을 이미 알아 읽지 않아도 된다 */ isKnown: boolean; token: string; onExpire: () => void };

/** 커밋 하나에서 바뀐 것. 다른 커밋을 고르면 앞의 것은 바로 치운다 */
export function useCommit({ sha, isKnown, token, onExpire }: Options) {
  const [found, setFound] = useState<{ sha: string; detail?: CommitDetail; failure?: string }>();
  const [attempt, setAttempt] = useState(0);
  const fail = useEffectEvent((error: unknown) => {
    if (error instanceof TokenRejectedError) {
      onExpire();
      return t("로그인이 만료됐습니다.");
    }
    if (error instanceof RequestError && [404, 422].includes(error.status)) return t("GitHub에서 이 커밋을 찾지 못했습니다.");
    return error instanceof ConnectionError ? t("GitHub에 연결하지 못했습니다.") : String(error);
  });
  useEffect(() => {
    if (isKnown) return;
    let stale = false;
    readCommit(token, sha).then(
      (detail) => !stale && setFound({ sha, detail }),
      (error) => !stale && setFound({ sha, failure: fail(error) }),
    );
    return () => {
      stale = true;
    };
  }, [sha, isKnown, token, attempt]);
  const { detail, failure } = found?.sha === sha ? found : {};
  return {
    detail,
    failure,
    retry: () => {
      setFound(undefined);
      setAttempt(attempt + 1);
    },
  };
}
