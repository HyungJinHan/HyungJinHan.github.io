"use client";

import { useEffect, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useRootData } from "@/hooks/use-root-data";
import { closeTerminal, resizeTerminal, toggleLargeTerminal, toggleTerminal, useIsLargeTerminal, useTerminalHeight } from "@/hooks/use-terminal";
import { SHELL_NAME } from "@/lib/terminal/commands";
import { cn } from "@/lib/utils";

const WIDE = "(width >= 64rem)";
/** 화살표를 한 번 누를 때 바뀌는 높이 */
const STEP = 24;
const BUTTON = "rounded p-1.5 transition-colors hover:bg-hover hover:text-text-strong";

/** 터미널이 놓이는 자리. 닫혀 있어도 위쪽 선을 끌어 올리거나 Ctrl+` 를 누르면 열린다. 블로그의 터미널과 글 관리의 진행 상황이 함께 쓴다 */
export function TerminalFrame({ className, children }: { className: string; children: ReactNode }) {
  const { t } = useTranslation();
  const height = useTerminalHeight();

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!event.ctrlKey || event.code !== "Backquote" || !matchMedia(WIDE).matches) return;
      event.preventDefault();
      toggleTerminal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    resizeTerminal(event.currentTarget.parentElement!.getBoundingClientRect().bottom - event.clientY);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowUp: STEP, ArrowDown: -STEP }[event.key];
    if (!step) return;
    event.preventDefault();
    resizeTerminal(height + step);
  };

  return (
    <div className={cn("hidden lg:block", className)}>
      <div
        role="separator"
        // 닫았을 때는 상태 줄의 버튼으로 연다
        tabIndex={height ? 0 : -1}
        aria-orientation="horizontal"
        aria-label={t("창 높이")}
        aria-valuenow={height}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={drag}
        className="absolute inset-x-0 -top-1 z-10 h-2 cursor-ns-resize touch-none outline-none after:absolute after:inset-x-0 after:top-[3px] after:h-0.5 after:bg-accent after:opacity-0 after:transition-opacity after:delay-100 hover:after:opacity-100 focus-visible:after:opacity-100 active:after:opacity-100"
      />
      {children}
    </div>
  );
}

type TerminalWindowProps = {
  title: string;
  /** 없으면 지울 수 없는 때다 */
  onClear?: () => void;
  clearTitle?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  children: ReactNode;
};

export function TerminalWindow({ title, onClear, clearTitle, onClick, children }: TerminalWindowProps) {
  const { t } = useTranslation();
  const os = useRootData("os", "mac");
  const isLarge = useIsLargeTerminal();
  const sizeLabel = isLarge ? t("원래 크기로") : t("크게 보기");
  return (
    <section aria-label={title} className="flex h-(--terminal-space) flex-col border-t bg-editor">
      <div className="flex h-[34px] shrink-0 items-center bg-shell pr-3.5 text-xs text-text-dim">
        <h2 className="flex h-full items-center bg-editor px-5 text-text-strong">{title}</h2>
        <span className="mr-2 ml-auto flex items-center gap-1.5">
          <Icon name="terminal" size={14} />
          {SHELL_NAME[os]}
        </span>
        <button type="button" aria-label={t("화면 지우기")} title={clearTitle ?? t("화면 지우기")} disabled={!onClear} onClick={onClear} className={cn(BUTTON, "disabled:pointer-events-none disabled:opacity-45")}>
          <Icon name="trash" size={15} />
        </button>
        <button type="button" aria-label={sizeLabel} title={sizeLabel} onClick={toggleLargeTerminal} className={BUTTON}>
          <Icon name={isLarge ? "shrink" : "expand"} size={14} />
        </button>
        <button type="button" aria-label={t("닫기")} title={t("닫기 (Ctrl+`)")} onClick={closeTerminal} className={BUTTON}>
          <Icon name="close" size={15} />
        </button>
      </div>
      {/* 거꾸로 쌓아서 새로 나온 글이 늘 보인다 */}
      <div onClick={onClick} className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overscroll-contain px-5">
        <div className="shrink-0 grow pt-2 pb-3 font-mono text-sm leading-6">{children}</div>
      </div>
    </section>
  );
}

type TerminalButtonProps = { label: string; title?: string; className?: string; children?: ReactNode };

/** 상태 줄에서 터미널을 여닫는다 */
export function TerminalButton({ label, title, className, children }: TerminalButtonProps) {
  const isOpen = useTerminalHeight() > 0;
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      title={title}
      onClick={toggleTerminal}
      className={cn("-mx-1.5 flex h-full items-center gap-[5px] px-1.5 transition-colors hover:bg-hover hover:text-text-strong", isOpen && "text-text-strong", className)}
    >
      <Icon name="terminal" size={13} />
      {label}
      {!isOpen && children}
    </button>
  );
}
