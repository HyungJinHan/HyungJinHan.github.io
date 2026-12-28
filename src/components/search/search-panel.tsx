"use client";

import { Dialog } from "radix-ui";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { keepForPanelButtons, useShell } from "@/components/editor/shell-context";
import { useBackToClose } from "@/hooks/use-back-to-close";
import { SearchBox } from "./search-box";

/** 넓은 화면에서는 제목 줄 아래로 펼치고, 휴대폰에서는 아래 메뉴만 남기고 화면을 채운다 */
export function SearchPanel() {
  const { t } = useTranslation();
  const { panel, setPanel, tags } = useShell();
  const open = panel === "search";
  const close = () => setPanel(null);
  useBackToClose(open, close);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
      event.preventDefault();
      setPanel("search");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setPanel]);

  return (
    <Dialog.Root modal={false} open={open} onOpenChange={(next) => !next && close()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onInteractOutside={keepForPanelButtons}
          className="fixed inset-x-0 top-0 bottom-nav z-30 flex flex-col px-safe bg-editor text-text outline-none data-[state=open]:animate-fade-in lg:right-auto lg:bottom-auto lg:left-1/2 lg:w-[704px] lg:-translate-x-1/2 lg:bg-transparent"
        >
          <Dialog.Title className="sr-only">{t("글 검색")}</Dialog.Title>
          <SearchBox popularTags={tags.slice(0, 5).map(({ name }) => name)} onClose={close} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
