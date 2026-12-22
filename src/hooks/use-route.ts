"use client";

import { useSyncExternalStore } from "react";
import { readRoute } from "@/lib/admin/route";

function subscribe(notify: () => void) {
  addEventListener("hashchange", notify);
  return () => removeEventListener("hashchange", notify);
}

/** 고치고 있는 글의 id. 목록 화면이면 null */
export const useEditingId = () => readRoute(useSyncExternalStore(subscribe, () => location.hash, () => ""));
