"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { readFile, TokenRejectedError } from "@/lib/admin/github";
import { splitSource } from "@/lib/posts/front-matter";

/** 한꺼번에 읽는 수. GitHub 은 너무 많이 물으면 막는다 */
const WORKERS = 12;
/** 지문이 같으면 본문도 같다 */
const bodies = new Map<string, string>();

type Options = { /** 읽을 파일의 지문 */ shas: string[]; /** 찾기 시작하면 true */ isOn: boolean; token: string; onExpire: () => void };

/** 글의 본문. 찾기 시작할 때 한 번만 읽고, 읽은 것부터 찾을 수 있다 */
export function useBodies({ shas, isOn, token, onExpire }: Options) {
  const [, setCount] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const missing = isOn ? shas.filter((sha) => !bodies.has(sha)) : [];
  const key = shas.join();
  const expire = useEffectEvent(onExpire);

  useEffect(() => {
    if (!isOn) return;
    let stale = false;
    const queue = key.split(",").filter((sha) => sha && !bodies.has(sha));
    const work = async () => {
      for (let sha = queue.shift(); sha && !stale; sha = queue.shift()) {
        const source = await readFile(token, sha);
        bodies.set(sha, (splitSource(source)?.body ?? source).replace(/^\n+/, ""));
        // 하나 읽을 때마다 목록을 다시 그리면 치던 글자가 밀린다
        if (!stale && queue.length % WORKERS === 0) setCount(bodies.size);
      }
    };
    Promise.all(Array.from({ length: WORKERS }, work))
      .then(() => !stale && setCount(bodies.size))
      .catch((error) => {
        if (stale) return;
        stale = true;
        if (error instanceof TokenRejectedError) expire();
        setHasFailed(true);
      });
    return () => {
      stale = true;
    };
  }, [key, isOn, token, attempt]);

  return {
    read: (sha: string) => bodies.get(sha),
    status: missing.length === 0 ? "ready" : hasFailed ? "failed" : "loading",
    retry: () => {
      setHasFailed(false);
      setAttempt(attempt + 1);
    },
  } as const;
}
