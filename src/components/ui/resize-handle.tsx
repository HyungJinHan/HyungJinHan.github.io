"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { cn } from "@/lib/utils";

/** 화살표를 한 번 누를 때 바뀌는 크기 */
const STEP = 24;

const LOOK = {
  // 위로 끌면 커진다
  height: { orientation: "horizontal", keys: { ArrowUp: STEP, ArrowDown: -STEP }, box: "inset-x-0 h-2 cursor-ns-resize after:inset-x-0 after:top-[3px] after:h-0.5" },
  // 오른쪽으로 끌면 커진다
  width: { orientation: "vertical", keys: { ArrowRight: STEP, ArrowLeft: -STEP }, box: "w-2 cursor-ew-resize after:inset-y-0 after:left-[3px] after:w-0.5" },
} as const;

type ResizeHandleProps = {
  of: keyof typeof LOOK;
  label: string;
  value: number;
  isFocusable?: boolean;
  /** 끄는 동안의 자리 */
  onDrag: (event: PointerEvent<HTMLDivElement>) => void;
  /** 화살표로 바꿀 만큼 */
  onStep: (step: number) => void;
  onDoubleClick?: () => void;
  className?: string;
};

/** 창의 가장자리를 끌어 크기를 바꾸는 선. 터미널의 높이와 왼쪽 칸의 너비가 함께 쓴다 */
export function ResizeHandle({ of, label, value, isFocusable = true, onDrag, onStep, onDoubleClick, className }: ResizeHandleProps) {
  const { orientation, keys, box } = LOOK[of];
  const onKeyDown = (event: KeyboardEvent) => {
    const step = (keys as Record<string, number>)[event.key];
    if (!step) return;
    event.preventDefault();
    onStep(step);
  };
  return (
    <div
      role="separator"
      tabIndex={isFocusable ? 0 : -1}
      aria-orientation={orientation}
      aria-label={label}
      aria-valuenow={value}
      onKeyDown={onKeyDown}
      onDoubleClick={onDoubleClick}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && onDrag(event)}
      // 여닫을 때의 움직임이 끄는 손을 늦게 따라오지 않게 한다 (globals.css)
      onGotPointerCapture={() => (document.documentElement.dataset.resizing = "")}
      onLostPointerCapture={() => delete document.documentElement.dataset.resizing}
      className={cn(
        "absolute z-10 touch-none outline-none after:absolute after:bg-accent after:opacity-0 after:transition-opacity after:delay-100 hover:after:opacity-100 focus-visible:after:opacity-100 active:after:opacity-100",
        box,
        className,
      )}
    />
  );
}
