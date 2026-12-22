"use client";

import { useSyncExternalStore } from "react";

function subscribe(notify: () => void) {
  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(notify);
  };
  const observer = new ResizeObserver(schedule);
  observer.observe(document.body);
  window.addEventListener("scroll", schedule, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("scroll", schedule);
  };
}

/** 스크롤에 따라 바뀌는 값. 값이 그대로면 다시 그리지 않는다 */
export const useScrollValue = <T extends string | number>(read: () => T, initial: T) =>
  useSyncExternalStore(subscribe, read, () => initial);

function readPercent() {
  const { scrollHeight, clientHeight } = document.documentElement;
  const range = scrollHeight - clientHeight;
  return range > 0 ? Math.min(100, Math.round((window.scrollY / range) * 100)) : 0;
}

export const useScrollPercent = () => useScrollValue(readPercent, 0);
