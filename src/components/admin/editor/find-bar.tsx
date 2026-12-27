"use client";

import type { KeyboardEvent, RefObject } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import type { useFind } from "@/hooks/use-find";
import { useIsMac } from "@/hooks/use-is-mac";
import type { useTextHistory } from "@/hooks/use-text-history";
import { readShortcut } from "@/lib/admin/shortcuts";
import { cn } from "@/lib/utils";
import { FIELD } from "./field";

const HEIGHT = "h-10 lg:h-7";
const ICON = "flex size-10 shrink-0 items-center justify-center rounded transition-colors hover:bg-hover active:bg-selected aria-disabled:cursor-default aria-disabled:opacity-35 lg:size-7";
const BUTTON = cn(buttonStyle("outline"), HEIGHT, "shrink-0 px-3 text-sm aria-disabled:cursor-default aria-disabled:opacity-50 lg:px-2.5 lg:text-[13px]");

type FindBarProps = { input: RefObject<HTMLInputElement | null>; find: ReturnType<typeof useFind>; history: ReturnType<typeof useTextHistory> };

/** 본문 위에서 찾고 바꾸는 줄 */
export function FindBar({ input, find, history }: FindBarProps) {
  const { t } = useTranslation();
  const isMac = useIsMac();
  const isNone = find.count === 0;
  const status = find.replaced ? t("{{count}}곳을 바꿨습니다", { count: find.replaced }) : find.word && (isNone ? t("없음") : `${find.order} / ${find.count}`);

  const handleKey = (event: KeyboardEvent) => {
    // 한글을 조합하는 중의 Enter 는 글자를 마치는 키다
    if (event.nativeEvent.isComposing) return;
    const id = readShortcut(event.nativeEvent, isMac);
    if (event.key === "Escape") find.close();
    // 바꾼 다음 바로 되돌릴 수 있게, 이 칸이 아니라 본문을 되돌린다
    else if (id === "undo") history.undo();
    else if (id === "redo") history.redo();
    else return;
    event.preventDefault();
  };

  return (
    <form
      role="search"
      aria-label={t("찾아 바꾸기")}
      onSubmit={(event) => event.preventDefault()}
      onKeyDown={handleKey}
      // 누르는 동안 입력칸이 초점을 잃지 않아야 휴대폰의 키보드가 내려가지 않는다
      onMouseDown={(event) => !(event.target instanceof HTMLInputElement) && event.preventDefault()}
      className="grid shrink-0 grid-cols-1 gap-2 border-b bg-shell py-2 pr-1.5 pl-3 lg:gap-1.5 lg:pr-2"
    >
      <div className="flex items-center lg:gap-0.5">
        <label className={cn(FIELD, HEIGHT, "mr-0.5 flex min-w-0 flex-1 items-center gap-2 focus-within:border-accent lg:mr-1")}>
          <input
            ref={input}
            aria-label={t("찾을 말")}
            placeholder={t("찾을 말")}
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={find.word}
            onChange={(event) => find.changeWord(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && !event.nativeEvent.isComposing && find.move(event.shiftKey ? -1 : 1)}
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-text-dim"
          />
          <span role="status" className="shrink-0 text-[13px] text-text-dim tabular-nums">
            {status}
          </span>
        </label>
        <button type="button" aria-label={t("이전 찾기")} title={`${t("이전 찾기")} (Shift+Enter)`} aria-disabled={isNone} onClick={() => find.move(-1)} className={ICON}>
          <Icon name="chevron" size={17} className="-rotate-90" />
        </button>
        <button type="button" aria-label={t("다음 찾기")} title={`${t("다음 찾기")} (Enter)`} aria-disabled={isNone} onClick={() => find.move(1)} className={ICON}>
          <Icon name="chevron" size={17} className="rotate-90" />
        </button>
        <button type="button" aria-label={t("찾기 닫기")} title={`${t("찾기 닫기")} (Esc)`} onClick={find.close} className={ICON}>
          <Icon name="close" size={17} />
        </button>
      </div>
      <div className="flex items-center gap-1.5 pr-1.5 lg:pr-1">
        <input
          aria-label={t("바꿀 말")}
          placeholder={t("바꿀 말")}
          enterKeyHint="done"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          value={find.next}
          onChange={(event) => find.setNext(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && !event.nativeEvent.isComposing && find.replaceOne()}
          className={cn(FIELD, HEIGHT, "min-w-0 flex-1")}
        />
        <button type="button" aria-disabled={isNone} onClick={find.replaceOne} className={BUTTON}>
          {t("바꾸기", { context: "text" })}
        </button>
        <button type="button" aria-disabled={isNone} onClick={find.replaceEvery} className={BUTTON}>
          {t("모두 바꾸기")}
        </button>
      </div>
    </form>
  );
}
