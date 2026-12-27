"use client";

import { useSyncExternalStore } from "react";

const DESKTOP = "(min-width: 1024px)";

function subscribe(notify: () => void) {
  const media = matchMedia(DESKTOP);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export const isDesktop = () => matchMedia(DESKTOP).matches;
export const useIsDesktop = () => useSyncExternalStore(subscribe, isDesktop, () => true);
