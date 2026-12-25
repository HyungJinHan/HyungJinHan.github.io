"use client";

import { useEffect, useState } from "react";
import { listCommits, type Commit } from "@/lib/admin/github";

/** 최근 커밋. key 가 바뀌면 다시 읽고, 그동안은 앞서 읽은 것을 보인다. 읽지 못했으면 null */
export function useCommits(token: string, key: string) {
  const [commits, setCommits] = useState<Commit[] | null>();
  useEffect(() => {
    let stale = false;
    listCommits(token).then(
      (found) => !stale && setCommits(found),
      () => !stale && setCommits((before) => before ?? null),
    );
    return () => {
      stale = true;
    };
  }, [token, key]);
  return commits;
}
