"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { changeEnd, NO_HISTORY, record, redo, undo, type History } from "@/lib/admin/history";

/** 본문을 고치고, 고친 것을 되돌린다. 이 화면을 떠나면 기록은 사라진다 */
export function useTextHistory(field: RefObject<HTMLTextAreaElement | null>, value: string, onChange: (value: string) => void) {
  const history = useRef<History>(NO_HISTORY);
  /** 한 번 누른 키로 두 번 바뀔 수 있어, 화면을 다시 그리기 전의 값도 알아야 한다 */
  const latest = useRef(value);
  const [can, setCan] = useState({ undo: false, redo: false });

  useLayoutEffect(() => {
    latest.current = value;
  }, [value]);

  const keep = (next: History, text: string) => {
    history.current = next;
    latest.current = text;
    setCan({ undo: next.past.length > 0, redo: next.future.length > 0 });
    onChange(text);
  };

  const step = (move: typeof undo) => {
    const before = latest.current;
    const moved = move(history.current, before);
    if (!moved) return;
    flushSync(() => keep(moved.history, moved.value));
    const caret = changeEnd(before, moved.value);
    field.current?.setSelectionRange(caret, caret);
    showLine(field.current, moved.value.slice(0, caret).split("\n").length - 1);
  };

  return {
    can,
    write: (after: string, isSameLetter: boolean) => {
      if (after !== latest.current) keep(record(history.current, { before: latest.current, after, at: Date.now(), isSameLetter }), after);
    },
    replace: (after: string) => {
      if (after !== latest.current) keep(record(history.current, { before: latest.current, after, at: Date.now(), isSameLetter: false, isReplaced: true }), after);
    },
    undo: () => step(undo),
    redo: () => step(redo),
  };
}

/** 입력칸은 글 전체 높이라 커서가 보이게 하려면 그 줄까지 옮겨야 한다 */
const showLine = (field: HTMLTextAreaElement | null, line: number) =>
  field?.previousElementSibling?.children[line]?.scrollIntoView({ block: "nearest" });
