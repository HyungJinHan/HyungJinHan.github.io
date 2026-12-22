"use client";

import { useSyncExternalStore } from "react";
import { draftStore } from "@/lib/admin/drafts";

export const useDrafts = () => useSyncExternalStore(draftStore.subscribe, draftStore.all, draftStore.none);
export const useSaveFailed = () => useSyncExternalStore(draftStore.subscribe, draftStore.failed, () => false);
