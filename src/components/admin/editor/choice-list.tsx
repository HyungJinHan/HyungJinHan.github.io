"use client";

import { Popover } from "radix-ui";
import type { ComponentProps, FormEvent, KeyboardEvent, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { BottomPanel } from "@/components/ui/bottom-panel";
import { FIELD } from "@/components/ui/field";
import { POPOVER } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

/** 위아래 화살표가 옮길 칸의 수. 다른 키면 undefined */
export const arrowMove = ({ key }: KeyboardEvent) => ({ ArrowDown: 1, ArrowUp: -1 })[key];

/** 화살표로 옮겨 갈 차례. 끝을 지나면 반대쪽으로 돌아간다 */
export const nextIndex = (active: number, move: number, count: number) =>
  active < 0 && move < 0 ? count - 1 : (active + move + count) % Math.max(count, 1);

/** PC 에서 입력칸 아래에 여는 목록. 입력칸이 초점을 쥐고 있는 동안만 열려 있다 */
export const ChoicePopover = ({ className, children }: { className: string; children: ReactNode }) => (
  <Popover.Portal>
    <Popover.Content
      align="start"
      sideOffset={4}
      collisionPadding={8}
      onOpenAutoFocus={(event) => event.preventDefault()}
      onCloseAutoFocus={(event) => event.preventDefault()}
      // 다른 곳을 누르면 입력칸이 초점을 잃으면서 닫힌다. 입력칸을 다시 누른 것은 바깥이 아니다
      onInteractOutside={(event) => event.preventDefault()}
      // 누르는 동안 입력칸이 초점을 잃으면 목록이 닫힌다
      onMouseDown={(event) => event.preventDefault()}
      className={cn(POPOVER, "overflow-y-auto p-[5px]", className)}
    >
      {children}
    </Popover.Content>
  </Popover.Portal>
);

type ChoicePanelProps = {
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  word: string;
  onWord: (word: string) => void;
  /** 입력을 마쳤을 때 */
  onSubmit: () => void;
  autoCapitalize?: ComponentProps<"input">["autoCapitalize"];
  /** 고를 목록 */
  children: ReactNode;
};

/** 휴대폰에서 아래에서 올라오는 목록. 위의 칸에 적으면 찾거나 새로 만든다 */
export function ChoicePanel({ label, open, onOpenChange, word, onWord, onSubmit, autoCapitalize, children }: ChoicePanelProps) {
  const { t } = useTranslation();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  const content = (
    <>
      <form onSubmit={submit} className="shrink-0 px-4 pt-3 pb-2">
        <input
          type="text"
          aria-label={t("찾거나 새 이름 입력")}
          placeholder={t("찾거나 새 이름 입력")}
          enterKeyHint="done"
          autoCapitalize={autoCapitalize}
          autoComplete="off"
          spellCheck={false}
          value={word}
          onChange={(event) => onWord(event.target.value)}
          className={FIELD}
        />
      </form>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(12px+env(safe-area-inset-bottom))]">{children}</div>
    </>
  );
  return <BottomPanel isEditor open={open} onOpenChange={onOpenChange} title={label} height={420} closeBelow={200} tabs={[{ label, content }]} />;
}
