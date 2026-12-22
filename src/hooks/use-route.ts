"use client";

import { useSyncExternalStore } from "react";
import { readRoute } from "@/lib/admin/route";

function subscribe(notify: () => void) {
  addEventListener("hashchange", notify);
  return () => removeEventListener("hashchange", notify);
}

export const useRoute = () => readRoute(useSyncExternalStore(subscribe, () => location.hash, () => ""));
