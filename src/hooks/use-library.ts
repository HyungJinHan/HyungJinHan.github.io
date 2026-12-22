"use client";

import { useEffect, useState } from "react";
import { TokenRejectedError } from "@/lib/admin/github";
import { listPhotos } from "@/lib/admin/photos/library";

/** 저장소에 있는 사진의 주소. 다 읽기 전에는 undefined */
export function useLibrary(token: string, onExpire: () => void) {
  const [paths, setPaths] = useState<string[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let stale = false;
    listPhotos(token).then(
      (found) => !stale && setPaths(found),
      (error) => {
        if (stale) return;
        if (error instanceof TokenRejectedError) onExpire();
        else setFailed(true);
      },
    );
    return () => {
      stale = true;
    };
  }, [token, attempt, onExpire]);
  return {
    paths,
    failed,
    retry: () => {
      setFailed(false);
      setAttempt(attempt + 1);
    },
  };
}
