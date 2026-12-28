"use client";

import { useSyncExternalStore } from "react";
import { readRoute } from "@/lib/admin/route";

/** 글 관리의 왼쪽 칸에 보일 것. 글 탐색기와 블로그 관리 */
export type AdminSide = "files" | "blog";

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

/** 정보나 블로그 설정의 주소로 바로 들어왔으면 그 메뉴부터 보인다 */
const read = () => (state ??= { ...FIRST, side: ["about", "blog"].includes(readRoute(location.hash).screen) ? "blog" : "files" });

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
