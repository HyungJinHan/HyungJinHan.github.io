"use client";

import { createContext, useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { BottomPanel } from "@/components/ui/bottom-panel";
import { TerminalButton, TerminalFrame, TerminalWindow } from "@/components/ui/terminal-window";
import { closeTerminal, openTerminal, useTerminalHeight } from "@/hooks/use-terminal";
import { isDesktop, useIsDesktop } from "@/hooks/use-media";
import { cn } from "@/lib/utils";
import { Mark, STATUS, type Status } from "./step-list";

/** 상태 줄에 여닫는 버튼을 둘 때다. 화면마다 넘기지 않아도 AdminShell 이 읽는다 */
export const ProgressContext = createContext<{ status?: Status } | undefined>(undefined);

type ProgressPanelProps = { /** 없으면 지울 수 없는 때다 */ onClear?: () => void; hidesClear?: boolean; /** PC 에서 놓일 자리 */ className?: string; children: ReactNode };

/** 진행 상황을 터미널에 나온 것처럼 보인다. PC 는 블로그의 터미널과 같은 창, 휴대폰은 아래에서 올라오는 창이다 */
export function ProgressPanel({ onClear, hidesClear, className = "relative shrink-0", children }: ProgressPanelProps) {
  const { t } = useTranslation();
  const isOpen = useTerminalHeight() > 0;
  const title = t("진행 상황");
  // 휴대폰에서는 화면을 가리므로 다른 화면에 다녀오면 닫아 둔다
  useEffect(
    () => () => {
      if (!isDesktop()) closeTerminal();
    },
    [],
  );
  const content = <div aria-live="polite">{children}</div>;
  if (useIsDesktop()) {
    return (
      <TerminalFrame className={className}>
        {isOpen && (
          <TerminalWindow title={title} onClear={onClear} hidesClear={hidesClear}>
            {content}
          </TerminalWindow>
        )}
      </TerminalFrame>
    );
  }
  return (
    <BottomPanel
      title={title}
      height={330}
      closeBelow={140}
      open={isOpen}
      onOpenChange={(open) => !open && closeTerminal()}
      tabs={[
        {
          label: title,
          // 거꾸로 쌓아서 새로 나온 글이 늘 보인다
          content: (
            <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overscroll-contain px-4">
              <div className="shrink-0 grow pt-2 pb-3.5 font-mono text-sm leading-6">{content}</div>
            </div>
          ),
        },
      ]}
    />
  );
}

const Text = ({ status: { state, text } }: { status: Status }) => (
  <span className="flex min-w-0 items-center">
    <Mark state={state} />
    <span className={cn("truncate", STATUS[state].color)}>{text}</span>
  </span>
);

/** 상태 줄의 버튼. 창을 닫아 두면 어디까지 됐는지 옆에 짧게 보인다 */
export const ProgressButton = ({ status }: { status?: Status }) => {
  const { t } = useTranslation();
  return (
    <TerminalButton label={t("진행 상황")} title={t("진행 상황 (Ctrl+`)")}>
      {status && (
        <span className="ml-2.5 max-w-80">
          <Text status={status} />
        </span>
      )}
    </TerminalButton>
  );
};

/** 휴대폰에는 상태 줄이 없어 화면 안의 줄로 다시 연다 */
export const ProgressRow = ({ status, className }: { status?: Status; className?: string }) => {
  const { t } = useTranslation();
  return (
    status && (
      <button type="button" onClick={openTerminal} className={cn("flex h-12 w-full items-center gap-3 border-y px-4 text-left text-sm active:bg-selected lg:hidden", className)}>
        <Icon name="terminal" size={16} className="shrink-0 text-text-dim" />
        <span className="shrink-0 text-text-strong">{t("진행 상황")}</span>
        <span className="flex min-w-0 flex-1 justify-end">
          <Text status={status} />
        </span>
      </button>
    )
  );
};
