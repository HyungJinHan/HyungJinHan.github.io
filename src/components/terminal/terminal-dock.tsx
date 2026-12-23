"use client";

import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useState, type PointerEvent } from "react";
import type { Owner } from "@/lib/terminal/commands";

const Terminal = dynamic(() => import("./terminal"), { ssr: false });

const FIRST_HEIGHT = 260;
const MIN_HEIGHT = 120;
/** 이보다 작게 끌어 내리면 닫는다 */
const CLOSE_BELOW = 70;
const WIDE = "(width >= 64rem)";

/** 상태 줄 위에 숨어 있는 터미널. Ctrl+` 를 누르거나 상태 줄의 위쪽 선을 끌어 올리면 나온다. 휴대폰에는 없다 */
export function TerminalDock({ owner }: { owner: Owner }) {
  const [height, setHeight] = useState(0);
  const [wasOpened, setWasOpened] = useState(false);
  if (height > 0 && !wasOpened) setWasOpened(true);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.ctrlKey || event.code !== "Backquote" || !matchMedia(WIDE).matches) return;
      event.preventDefault();
      setHeight((current) => (current ? 0 : FIRST_HEIGHT));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // 본문과 알림이 터미널에 가리지 않게 자리를 비운다 (globals.css 의 --spacing-dock)
  useLayoutEffect(() => {
    document.documentElement.style.setProperty("--terminal-height", `${height}px`);
  }, [height]);

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const status = document.querySelector("footer[data-status-bar]")?.getBoundingClientRect().top ?? window.innerHeight;
    const next = status - event.clientY;
    setHeight(next < CLOSE_BELOW ? 0 : Math.max(MIN_HEIGHT, next));
  };

  return (
    <div className="hidden lg:block">
      <div
        aria-hidden="true"
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={drag}
        className="fixed right-0 bottom-[calc(var(--spacing-dock)-4px)] left-12 z-25 h-2 cursor-ns-resize touch-none after:absolute after:inset-x-0 after:top-[3px] after:h-0.5 after:bg-accent after:opacity-0 after:transition-opacity after:delay-100 hover:after:opacity-100 active:after:opacity-100"
      />
      {wasOpened && (
        <Terminal
          owner={owner}
          isOpen={height > 0}
          onClose={() => setHeight(0)}
          onNeedHeight={(needed) => setHeight((current) => Math.max(current, needed))}
        />
      )}
    </div>
  );
}
