"use client";

import { useSyncExternalStore } from "react";
import { draftStore, aboutStore, removalStore } from "@/lib/admin/drafts";

export const useDrafts = () => useSyncExternalStore(draftStore.subscribe, draftStore.all, draftStore.none);
export const useRemovals = () => useSyncExternalStore(removalStore.subscribe, removalStore.all, removalStore.none);
/** 정보 화면을 고치던 것. 하나뿐이다 */
export const useAboutDraft = () => useSyncExternalStore(aboutStore.subscribe, aboutStore.all, aboutStore.none).at(0);
export const useSaveFailed = (store: Pick<typeof draftStore, "subscribe" | "failed"> = draftStore) =>
  useSyncExternalStore(store.subscribe, store.failed, () => false);
