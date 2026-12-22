"use client";

import { Dialog } from "radix-ui";
import { useEffect } from "react";
import { useShell } from "@/components/editor/shell-context";
import { SearchBox } from "./search-box";

/** 다시 누르면 닫는 검색 버튼에 붙인다. 바깥을 누른 것으로 보고 닫았다가 다시 열지 않게 한다 */
export const SEARCH_TOGGLE = { "data-search-toggle": "" };

/** 넓은 화면에서는 제목 줄 아래로 펼치고, 휴대폰에서는 아래 메뉴만 남기고 화면을 채운다 */
export function SearchPanel({ popularTags }: { popularTags: string[] }) {
  const { panel, setPanel } = useShell();
  const open = panel === "search";
  const close = () => setPanel(null);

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
          onInteractOutside={(event) => {
            if ((event.target as Element).closest?.("[data-search-toggle]")) event.preventDefault();
          }}
          className="fixed inset-x-0 top-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1px)] z-30 flex flex-col bg-editor text-text outline-none data-[state=open]:animate-fade-in lg:right-auto lg:bottom-auto lg:left-1/2 lg:w-[704px] lg:-translate-x-1/2 lg:bg-transparent"
        >
          <Dialog.Title className="sr-only">글 검색</Dialog.Title>
          <SearchBox popularTags={popularTags} onClose={close} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
