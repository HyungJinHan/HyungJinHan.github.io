"use client";

import { useSyncExternalStore } from "react";
import { photoStore } from "@/lib/admin/photos/store";

/** 아직 올리지 않은 사진. 올렸을 때의 주소로 찾는다 */
export const usePhotos = () => useSyncExternalStore(photoStore.subscribe, photoStore.all, photoStore.none);
