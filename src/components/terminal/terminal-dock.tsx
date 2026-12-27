"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { TerminalFrame } from "@/components/ui/terminal-window";
import { rememberOpened, useTerminalHeight } from "@/hooks/use-terminal";
import type { Owner } from "@/lib/terminal/commands";

const Terminal = dynamic(() => import("./terminal"), { ssr: false });

/** 상태 줄 위의 터미널. 휴대폰에는 없다 */
export function TerminalDock({ owner }: { owner: Owner }) {
  const isOpen = useTerminalHeight() > 0;
  const [wasOpened, setWasOpened] = useState(false);
  if (isOpen && !wasOpened) setWasOpened(true);
  useEffect(() => {
    if (wasOpened) rememberOpened();
  }, [wasOpened]);
  return (
    <TerminalFrame className="fixed right-0 bottom-status left-[calc(3rem+var(--spacing-sidebar))] z-20 transition-[left] duration-200 explorer-closed:left-12">
      {wasOpened && <Terminal owner={owner} />}
    </TerminalFrame>
  );
}
