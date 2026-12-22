"use client";

import { useEffect, useState, type RefObject } from "react";

/** 화면 근처까지 내려오면 true. 한 번 켜지면 꺼지지 않는다 */
export function useNearScreen(target: RefObject<HTMLElement | null>, margin = "600px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !target.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: margin });
    observer.observe(target.current);
    return () => observer.disconnect();
  }, [near, target, margin]);
  return near;
}
