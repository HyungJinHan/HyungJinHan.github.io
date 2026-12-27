"use client";

import { useState, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { TerminalWindow } from "@/components/ui/terminal-window";
import { growTerminal, useTerminalHeight, useTerminalRequest } from "@/hooks/use-terminal";
import type { Owner } from "@/lib/terminal/commands";
import { RaceView } from "./race-view";
import { ShellView } from "./shell-view";
import { SwimView } from "./swim-view";
import { useShellSession, type Game } from "./use-shell-session";

const GAME = {
  race: { View: RaceView, height: 330 },
  swim: { View: SwimView, height: 372 },
};

/** 닫아도 치던 것과 나온 글이 남는다. 게임은 닫으면 처음부터다 */
export default function Terminal({ owner }: { owner: Owner }) {
  const { t } = useTranslation();
  const isOpen = useTerminalHeight() > 0;
  const [game, setGame] = useState<Game | null>(null);
  const session = useShellSession(owner, (chosen) => {
    setGame(chosen);
    growTerminal(GAME[chosen].height);
  });
  // 게임을 하다가 다른 명령을 부탁하면 게임을 마친다
  if (useTerminalRequest() && game) setGame(null);
  if (!isOpen) return null;
  const GameView = game && GAME[game].View;

  /** 글자를 골라 복사하는 중에는 입력 칸으로 옮기지 않는다 */
  const focusInput = (event: MouseEvent<HTMLElement>) => {
    if (getSelection()?.isCollapsed) event.currentTarget.querySelector("input")?.focus({ preventScroll: true });
  };

  return (
    <TerminalWindow title={t("터미널")} clearTitle={t("화면 지우기 (Ctrl+L)")} onClear={game ? undefined : session.clear} onClick={focusInput}>
      {GameView ? <GameView onQuit={() => setGame(null)} /> : <ShellView session={session} />}
    </TerminalWindow>
  );
}
