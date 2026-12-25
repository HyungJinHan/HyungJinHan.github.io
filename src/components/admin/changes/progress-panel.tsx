"use client";

import { useId, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { PANEL_BUTTON, PanelHead } from "@/components/ui/panel-head";
import { resizeProgress, toggleProgress, useProgressPanel } from "@/hooks/use-progress-panel";
import { cn } from "@/lib/utils";
import { Dot, STATUS, type Status } from "./step-list";

/** 화살표를 한 번 누를 때 바뀌는 높이 */
const STEP = 24;

type ProgressPanelProps = { label: string; /** 접었을 때 이름 옆에 보이는 한 줄 */ status?: Status; children: ReactNode };

/** 본문 아래의 진행 상황. 블로그의 터미널처럼 위쪽 선을 끌어 높이를 바꾼다. 휴대폰에서는 화면 안에 이어서 보인다 */
export function ProgressPanel({ label, status, children }: ProgressPanelProps) {
  const { t } = useTranslation();
  const id = useId();
  const { height, isOpen } = useProgressPanel();

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    resizeProgress(event.currentTarget.parentElement!.getBoundingClientRect().bottom - event.clientY);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowUp: STEP, ArrowDown: -STEP }[event.key];
    if (!step) return;
    event.preventDefault();
    if (isOpen) resizeProgress(height + step);
    else if (step > 0) toggleProgress();
  };

  return (
    <section
      aria-label={label}
      style={{ "--height": `${height}px` } as CSSProperties}
      // 창이 낮아져도 본문을 다 덮지 않게 한다
      className={cn("relative hidden shrink-0 flex-col border-t bg-editor lg:flex", isOpen && "h-[min(var(--height),100dvh-200px)]")}
    >
      <div
        role="separator"
        tabIndex={0}
        aria-orientation="horizontal"
        aria-label={t("진행 상황의 높이")}
        aria-controls={id}
        aria-valuenow={isOpen ? height : 0}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={drag}
        className="absolute inset-x-0 -top-1 z-10 h-2 cursor-ns-resize touch-none outline-none after:absolute after:inset-x-0 after:top-[3px] after:h-0.5 after:bg-accent after:opacity-0 after:transition-opacity after:delay-100 hover:after:opacity-100 focus-visible:after:opacity-100 active:after:opacity-100"
      />
      <div className="relative transition-colors hover:text-text-strong">
        <PanelHead title={label} isOpen={isOpen}>
          <p role="status" className="flex min-w-0 flex-1 items-center gap-2">
            {!isOpen && status && (
              <>
                <Dot className={cn(STATUS[status.state].color, STATUS[status.state].dot)} />
                <span className={cn("truncate", status.state === "fail" ? "text-hash" : "text-text")}>{status.text}</span>
              </>
            )}
          </p>
          {/* 줄 어디를 눌러도 접고 펼친다 */}
          <button
            type="button"
            aria-label={isOpen ? t("진행 상황 접기") : t("진행 상황 펼치기")}
            aria-expanded={isOpen}
            aria-controls={id}
            onClick={toggleProgress}
            className={cn(PANEL_BUTTON, "after:absolute after:inset-0")}
          >
            <Icon name="chevron" size={16} className={isOpen ? "rotate-90" : "-rotate-90"} />
          </button>
        </PanelHead>
      </div>
      <div id={id} hidden={!isOpen} className="min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-3.5">
        {children}
      </div>
    </section>
  );
}
