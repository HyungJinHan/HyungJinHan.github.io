"use client";

import { useEffect, useEffectEvent, useSyncExternalStore } from "react";
import { readRoute, type Route } from "@/lib/admin/route";
import { isDesktop } from "./use-media";
import { useSetting } from "./use-root-data";

/** 글 관리의 왼쪽 칸에 보일 것. 글 탐색기, 변경 사항, 블로그 관리 */
export type AdminSide = "files" | "changes" | "blog";

type State = {
  side: AdminSide;
  /** 블로그 설정에서 보고 있는 묶음. 찾는 동안에는 -1 */
  seen: number;
  /** 옮겨 가기를 기다리는 묶음. 화면이 열린 다음 옮긴다 */
  wanted?: number;
};

const FIRST: State = { side: "files", seen: 0 };
let state: State | undefined;
const listeners = new Set<() => void>();

const SIDES: Partial<Record<Route["screen"], AdminSide>> = { about: "blog", blog: "blog", changes: "changes", commit: "changes", update: "changes" };

/** 그 주소로 바로 들어왔으면 딸린 메뉴부터 보인다 */
const read = () => (state ??= { ...FIRST, side: SIDES[readRoute(location.hash).screen] ?? "files" });

function write(change: Partial<State>) {
  state = { ...read(), ...change };
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => void listeners.delete(notify);
}

export const useAdminSide = () => useSyncExternalStore(subscribe, read, () => FIRST);
export const setAdminSide = (side: AdminSide) => write({ side });
export const setSeenGroup = (seen: number) => write({ seen });
export const goToGroup = (wanted?: number) => write({ wanted });

/** 옆 칸에 올릴 버튼이 있는 화면을 열면 «변경 사항»을 편다. 휴대폰에는 옆 칸이 없다 */
export function useOpenChanges(isOpen: boolean) {
  const [, setExplorer] = useSetting("explorer", "open");
  const open = useEffectEvent(() => {
    if (!isDesktop()) return;
    setAdminSide("changes");
    setExplorer("open");
  });
  useEffect(() => {
    if (isOpen) open();
  }, [isOpen]);
}
