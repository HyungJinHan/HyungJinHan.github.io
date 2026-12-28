"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

/** 감춰 둔 화면으로 돌아왔을 때 보던 자리로 간다. 돌려준 것을 그 화면의 상자에 붙인다 */
export function useScrollMemory(shown: boolean) {
  const top = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (shown) scrollTo(0, top.current);
  }, [shown]);
  useEffect(() => {
    if (!shown) return;
    const remember = () => {
      // 목록을 감추면 화면이 짧아져 맨 위로 올라간다. 그것은 적지 않는다
      if (!box.current?.hidden) top.current = scrollY;
    };
    addEventListener("scroll", remember, { passive: true });
    return () => removeEventListener("scroll", remember);
  }, [shown]);
  return box;
}
