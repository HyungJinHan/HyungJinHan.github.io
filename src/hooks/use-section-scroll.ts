"use client";

import { useRef, useState } from "react";

/** 메뉴를 눌러 옮겨 가는 동안에는 지나가는 항목을 표시하지 않는다 */
const MOVE_TIME = 800;
const MARGIN = 20;

/** 긴 화면에서 항목으로 옮겨 가고, 지금 보는 항목을 알려 준다. 항목에는 data-section 을 붙인다 */
export function useSectionScroll<T extends string>(first: T) {
  const box = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(first);
  const movingUntil = useRef(0);

  const goTo = (id: T) => {
    const target = box.current?.querySelector<HTMLElement>(`[data-section="${id}"]`);
    if (!box.current || !target) return;
    movingUntil.current = Date.now() + MOVE_TIME;
    setCurrent(id);
    const top = box.current.scrollTop + target.getBoundingClientRect().top - box.current.getBoundingClientRect().top;
    box.current.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const follow = () => {
    if (!box.current || Date.now() < movingUntil.current) return;
    const sections = [...box.current.querySelectorAll<HTMLElement>("[data-section]")];
    const line = box.current.getBoundingClientRect().top + MARGIN;
    const seen = sections.filter((section) => section.getBoundingClientRect().top <= line).at(-1) ?? sections[0];
    if (seen) setCurrent(seen.dataset.section as T);
  };

  return { box, current, goTo, follow };
}
