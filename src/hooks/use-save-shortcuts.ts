"use client";

import { useEffect, useState } from "react";
import { useIsMac } from "./use-is-mac";
import { changesPath } from "@/lib/admin/route";
import { readShortcut } from "@/lib/admin/shortcuts";

type Options = { id: string; isReady: boolean; /** 창이 열려 있어 누른 것을 흘려보낸다 */ isBlocked?: boolean; isChanged: boolean; hasFailed: boolean; onRetry: () => void };

/** 어느 칸을 쓰는 중에도 되는 저장과 발행 준비. 저장을 누른 횟수를 돌려준다. 누를 때마다 알림을 새로 띄운다 */
export function useSaveShortcuts({ id, isReady, isBlocked = false, isChanged, hasFailed, onRetry }: Options) {
  const isMac = useIsMac();
  const [saves, setSaves] = useState(0);
  useEffect(() => {
    if (!isReady) return;
    const handle = (event: KeyboardEvent) => {
      const shortcut = readShortcut(event, isMac);
      if (shortcut !== "save" && shortcut !== "publish") return;
      event.preventDefault();
      if (event.repeat || isBlocked) return;
      if (shortcut === "save") {
        // 쓰는 대로 저장하고 있어, 저장하지 못했을 때만 다시 저장한다
        if (hasFailed) onRetry();
        setSaves((count) => count + 1);
      } else if (isChanged) location.hash = changesPath(id);
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [id, isReady, isBlocked, isChanged, hasFailed, onRetry, isMac]);
  return saves;
}
