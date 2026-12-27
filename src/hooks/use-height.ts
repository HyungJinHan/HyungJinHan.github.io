"use client";

import { useCallback, useState } from "react";

/** 내용에 따라 달라지는 높이. 돌려준 함수를 ref 에 넣는다 */
export function useHeight() {
  const [height, setHeight] = useState(0);
  const watch = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [height, watch] as const;
}
