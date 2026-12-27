"use client";

import dynamic from "next/dynamic";
import { useIsDesktop } from "@/hooks/use-media";
import { MinimapStrip } from "./minimap-strip";

const MinimapCanvas = dynamic(() => import("./minimap-canvas"), { ssr: false });

/** 글 전체를 줄여 그린 미니맵. 휴대폰에서는 받지도 않는다 */
export function Minimap() {
  const isDesktop = useIsDesktop();
  return <MinimapStrip>{isDesktop && <MinimapCanvas />}</MinimapStrip>;
}
