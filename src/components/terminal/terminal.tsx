"use client";

import { useState, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { PANEL_BUTTON, PanelHead } from "@/components/ui/panel-head";
import { useRootData } from "@/hooks/use-root-data";
import { toggleLargeTerminal, useIsLargeTerminal, useTerminalRequest } from "@/hooks/use-terminal";
import { SHELL_NAME, type Owner } from "@/lib/terminal/commands";
import { cn } from "@/lib/utils";
import { RaceView } from "./race-view";
import { ShellView } from "./shell-view";
import { SwimView } from "./swim-view";
import { useShellSession, type Game } from "./use-shell-session";

const GAME = {
  race: { View: RaceView, height: 330 },
  swim: { View: SwimView, height: 372 },
};

type TerminalProps = { owner: Owner; isOpen: boolean; onClose: () => void; onNeedHeight: (height: number) => void };

/** 닫아도 치던 것과 나온 글이 남는다. 게임은 닫으면 처음부터다 */
export default function Terminal({ owner, isOpen, onClose, onNeedHeight }: TerminalProps) {
  const { t } = useTranslation();
  const os = useRootData("os", "mac");
  const isLarge = useIsLargeTerminal();
  const [game, setGame] = useState<Game | null>(null);
  const session = useShellSession(owner, (chosen) => {
    setGame(chosen);
    onNeedHeight(GAME[chosen].height);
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
    <section
      aria-label={t("터미널")}
      className="fixed right-0 bottom-status left-[calc(3rem+var(--spacing-sidebar))] z-20 flex h-(--terminal-space) flex-col border-t bg-editor transition-[left] duration-200 explorer-closed:left-12"
    >
      <PanelHead title={t("터미널")} isOpen>
        <span className="mr-2 ml-auto flex items-center gap-1.5">
          <Icon name="terminal" size={14} />
          {SHELL_NAME[os]}
        </span>
        <button type="button" aria-label={t("화면 지우기")} title={t("화면 지우기 (Ctrl+L)")} disabled={game !== null} onClick={session.clear} className={cn(PANEL_BUTTON, "disabled:opacity-45")}>
          <Icon name="trash" size={15} />
        </button>
        <button type="button" aria-label={isLarge ? t("원래 크기로") : t("크게 보기")} title={isLarge ? t("원래 크기로") : t("크게 보기")} onClick={toggleLargeTerminal} className={PANEL_BUTTON}>
          <Icon name={isLarge ? "shrink" : "expand"} size={14} />
        </button>
        <button type="button" aria-label={t("터미널 닫기")} title={t("터미널 닫기 (Ctrl+`)")} onClick={onClose} className={PANEL_BUTTON}>
          <Icon name="close" size={15} />
        </button>
      </PanelHead>
      {/* 거꾸로 쌓아서 새로 나온 글이 늘 보인다 */}
      <div onClick={focusInput} className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overscroll-contain px-5">
        <div className="shrink-0 grow pt-2 pb-3 font-mono text-sm leading-6">
          {GameView ? <GameView onQuit={() => setGame(null)} /> : <ShellView session={session} />}
        </div>
      </div>
    </section>
  );
}
