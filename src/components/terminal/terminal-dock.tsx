"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type PointerEvent } from "react";
import { growTerminal, setTerminalHeight, toggleTerminal, useTerminalHeight } from "@/hooks/use-terminal-height";
import type { Owner } from "@/lib/terminal/commands";

const Terminal = dynamic(() => import("./terminal"), { ssr: false });

const MIN_HEIGHT = 120;
/** 이보다 작게 끌어 내리면 닫는다 */
const CLOSE_BELOW = 70;
const WIDE = "(width >= 64rem)";

/** 상태 줄 위의 터미널. 상태 줄의 버튼이나 Ctrl+` 를 누르거나, 상태 줄의 위쪽 선을 끌어 올리면 나온다. 휴대폰에는 없다 */
export function TerminalDock({ owner }: { owner: Owner }) {
  const height = useTerminalHeight();
  const [wasOpened, setWasOpened] = useState(false);
  if (height > 0 && !wasOpened) setWasOpened(true);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.ctrlKey || event.code !== "Backquote" || !matchMedia(WIDE).matches) return;
      event.preventDefault();
      toggleTerminal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const status = document.querySelector("footer[data-status-bar]")?.getBoundingClientRect().top ?? window.innerHeight;
    const next = status - event.clientY;
    setTerminalHeight(next < CLOSE_BELOW ? 0 : Math.max(MIN_HEIGHT, next));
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
        className="fixed right-0 bottom-[calc(var(--spacing-dock)-4px)] left-[calc(3rem+var(--spacing-sidebar))] z-25 h-2 cursor-ns-resize touch-none transition-[left] duration-200 explorer-closed:left-12 after:absolute after:inset-x-0 after:top-[3px] after:h-0.5 after:bg-accent after:opacity-0 after:transition-opacity after:delay-100 hover:after:opacity-100 active:after:opacity-100"
      />
      {wasOpened && <Terminal owner={owner} isOpen={height > 0} onClose={toggleTerminal} onNeedHeight={growTerminal} />}
    </div>
  );
}
