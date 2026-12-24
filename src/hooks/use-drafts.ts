"use client";

import { useSyncExternalStore } from "react";
import { draftStore, aboutStore, blogStore, removalStore, visibilityStore } from "@/lib/admin/drafts";
import { pickStore } from "@/lib/admin/picks";

export const useDrafts = () => useSyncExternalStore(draftStore.subscribe, draftStore.all, draftStore.none);
export const useRemovals = () => useSyncExternalStore(removalStore.subscribe, removalStore.all, removalStore.none);
/** 한꺼번에 공개나 비공개로 바꾸기로 한 예시 글 */
export const useVisibilities = () => useSyncExternalStore(visibilityStore.subscribe, visibilityStore.all, visibilityStore.none);
export const usePicks = () => useSyncExternalStore(pickStore.subscribe, pickStore.all, pickStore.none);
/** 정보 화면을 고치던 것. 하나뿐이다 */
export const useAboutDraft = () => useSyncExternalStore(aboutStore.subscribe, aboutStore.all, aboutStore.none).at(0);
/** 고치던 블로그 설정. 하나뿐이다 */
export const useBlogDraft = () => useSyncExternalStore(blogStore.subscribe, blogStore.all, blogStore.none).at(0);
export const useSaveFailed = (store: Pick<typeof draftStore, "subscribe" | "failed"> = draftStore) =>
  useSyncExternalStore(store.subscribe, store.failed, () => false);
