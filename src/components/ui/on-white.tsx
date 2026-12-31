"use client";

import type { ComponentProps, SyntheticEvent } from "react";
import { cn } from "@/lib/utils";

const markLoaded = (box: HTMLElement) => void (box.dataset.loaded = "");
const onLoad = (event: SyntheticEvent<HTMLElement>) => markLoaded(event.currentTarget);

/** 화면이 준비되기 전에 이미 다 받은 그림은 load 를 알리지 않는다 */
const checkLoaded = (box: HTMLElement | null) => {
  if (box?.querySelector("img")?.naturalWidth) markLoaded(box);
};

/** 투명한 그림 뒤에 흰 배경을 깐다. 그림이 뜨기 전에는 빈 흰 상자가 번쩍이지 않게 흐린 자리만 보인다 */
export function OnWhite({ as: Tag = "span", className, ...props }: ComponentProps<"span"> & { as?: "span" | "picture" }) {
  return <Tag {...props} ref={checkLoaded} onLoadCapture={onLoad} className={cn("on-white", className)} />;
}
