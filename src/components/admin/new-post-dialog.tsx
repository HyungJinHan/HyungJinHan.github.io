"use client";

import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { createStarterId } from "@/lib/admin/drafts";
import { editPath } from "@/lib/admin/route";
import type { StarterChoice } from "@/lib/admin/starters";
import { cn } from "@/lib/utils";
import { ChangedDot } from "./changed-dot";

const ACTION = "relative flex size-11 shrink-0 items-center justify-center text-text-dim transition-colors hover:text-text-strong lg:size-8";

type NewPostDialogProps = { open: boolean; choices: StarterChoice[]; onStart: (choice?: StarterChoice) => void; onDelete: (choice: StarterChoice) => void; onClose: () => void };

/** 새 글을 비운 채로 시작할지, 틀을 채운 채로 시작할지 고른다 */
export function NewPostDialog({ open, choices, onStart, onDelete, onClose }: NewPostDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5 data-[state=open]:animate-fade-in">
          <Dialog.Content className="flex max-h-[92dvh] w-full max-w-[400px] flex-col rounded-lg border border-field-line bg-widget p-5 text-text shadow-[0_8px_28px_rgb(0_0_0/.4)] outline-none data-[state=open]:animate-pop-in">
            <Dialog.Title className="font-bold text-text-strong">{t("새 글 쓰기")}</Dialog.Title>
            <Dialog.Description className="mt-2 mb-3 text-sm leading-relaxed">{t("틀을 고르면 그 내용이 채워진 채로 시작합니다.")}</Dialog.Description>
            <ul className="-mx-3 mb-4 flex min-h-0 flex-col gap-0.5 overflow-y-auto">
              <Choice title={t("빈 글")} outline={t("아무것도 채우지 않고 시작")} onStart={() => onStart()} />
              {choices.map((choice) => (
                <Choice key={choice.id} {...choice} onStart={() => onStart(choice)}>
                  <a href={editPath(choice.id)} onClick={onClose} aria-label={t("{{title}} 틀 고치기", { title: choice.title })} title={t("고치기")} className={ACTION}>
                    <Icon name="pen" size={16} />
                  </a>
                  <button type="button" onClick={() => onDelete(choice)} aria-label={t("{{title}} 틀 삭제", { title: choice.title })} title={t("삭제")} className={ACTION}>
                    <Icon name="trash" size={16} />
                  </button>
                </Choice>
              ))}
            </ul>
            <div className="flex shrink-0 justify-between gap-2">
              <a href={editPath(createStarterId())} onClick={onClose} className={cn(buttonStyle("outline"), "h-11 text-sm")}>
                <Icon name="plus" size={15} />
                {t("틀 만들기")}
              </a>
              <Dialog.Close className={cn(buttonStyle("outline"), "h-11 text-sm")}>{t("취소")}</Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type ChoiceProps = { title: string; outline: string; changed?: boolean; onStart: () => void; children?: ReactNode };

const Choice = ({ title, outline, changed, onStart, children }: ChoiceProps) => (
  <li className="relative flex min-h-[60px] shrink-0 items-center rounded pr-1 pl-3 transition-colors focus-within:bg-hover hover:bg-hover lg:min-h-[50px]">
    {/* 줄 어디를 눌러도 시작한다 */}
    <button type="button" onClick={onStart} className="min-w-0 flex-1 text-left outline-none after:absolute after:inset-0 after:rounded focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent">
      <span className="flex items-center gap-2 text-base text-text-strong lg:text-sm">
        <span className="truncate">{title}</span>
        {changed && <ChangedDot />}
      </span>
      <span className="block truncate text-[13px] text-text-dim">{outline}</span>
    </button>
    {children}
  </li>
);
