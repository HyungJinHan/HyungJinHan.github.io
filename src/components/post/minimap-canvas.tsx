"use client";

import { useRef } from "react";
import { useMinimap } from "@/hooks/use-minimap";

/** 제목으로 옮겨 가는 것은 왼쪽의 «개요»가 맡아, 화면을 읽어 주는 프로그램에는 감춘다 */
export default function MinimapCanvas() {
  const box = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLDivElement>(null);
  const handlers = useMinimap({ box, picture, slider });
  return (
    <div ref={box} {...handlers} className="group/map relative size-full touch-none overflow-hidden select-none">
      <div ref={picture} className="absolute inset-x-2.5 top-0 opacity-0 transition-opacity duration-300 will-change-transform data-ready:opacity-100" />
      <div
        ref={slider}
        className="absolute inset-x-0 top-0 bg-text-dim/20 opacity-0 transition-[background-color,opacity] group-hover/map:bg-text-dim/30 group-active/map:bg-text-dim/40 data-ready:opacity-100"
      />
    </div>
  );
}
