"use client";

import { useEffect, useEffectEvent, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { readShortcut } from "@/lib/admin/shortcuts";
import { findAll, replaceAll, type Range } from "@/lib/search/find";
import { useIsMac } from "./use-is-mac";

type Options = {
  input: RefObject<HTMLInputElement | null>;
  field: RefObject<HTMLTextAreaElement | null>;
  body: string;
  /** 열면서 찾을 말. 글 목록에서 본문을 찾아 들어왔을 때 */
  first?: string;
  /** 다른 창이 열려 있어 단축키를 흘려보낸다 */
  isBlocked: boolean;
  onOpen: () => void;
  /** 되돌릴 수 있게 본문을 고친다 */
  onReplace: (body: string) => void;
  /** 찾은 곳으로 옮겼다. 줄은 1부터 센다 */
  onMove: (line: number) => void;
};

export const lineAt = (text: string, at: number) => text.slice(0, at).split("\n").length;

/** 본문에서 찾고 바꾼다 */
export function useFind({ input, field, body, first = "", isBlocked, onOpen, onReplace, onMove }: Options) {
  const isMac = useIsMac();
  const [isOpen, setIsOpen] = useState(first !== "");
  const [word, setWord] = useState(first);
  const [next, setNext] = useState("");
  /** 여기부터 처음 나오는 것이 지금 보는 곳이다. 본문을 고쳐도 엉뚱한 곳으로 가지 않는다 */
  const [at, setAt] = useState(0);
  /** 옮긴 횟수. 바뀔 때마다 그 자리가 보이게 한다 */
  const [moves, setMoves] = useState(0);
  const [replaced, setReplaced] = useState<{ count: number; body: string } | null>(null);
  const found = isOpen ? findAll(body, word) : [];
  const index = Math.max(0, found.findIndex(({ from }) => from >= at));
  const current: Range | undefined = found[index];

  const move = (step: number) => {
    const target = found[(index + step + found.length) % found.length];
    if (!target) return;
    setAt(target.from);
    setMoves(moves + 1);
    onMove(lineAt(body, target.from));
  };

  const open = () => {
    const { value = "", selectionStart = 0, selectionEnd = 0 } = field.current ?? {};
    const selected = value.slice(selectionStart, selectionEnd);
    // 휴대폰은 누른 그 순간에 초점을 옮겨야 키보드가 올라온다
    flushSync(() => {
      onOpen();
      setIsOpen(true);
      if (!isOpen) setAt(selectionStart);
      if (selected && !selected.includes("\n")) {
        setWord(selected);
        setAt(selectionStart);
      }
      setMoves(moves + 1);
    });
    input.current?.focus();
    input.current?.select();
  };

  const close = () => {
    // 찾는 칸을 쓰고 있었을 때만 본문으로 돌아간다. 누르기만 했는데 휴대폰의 키보드가 올라오지 않는다
    const isTyping = input.current?.form?.contains(document.activeElement);
    setIsOpen(false);
    if (!isTyping || !field.current) return;
    field.current.focus({ preventScroll: true });
    if (current) field.current.setSelectionRange(current.from, current.to);
  };

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    // 찾는 칸에서 한 번 더 누르면 브라우저의 찾기가 열린다
    if (isBlocked || readShortcut(event, isMac) !== "find" || event.target === input.current) return;
    event.preventDefault();
    open();
  });
  useEffect(() => {
    const handle = (event: KeyboardEvent) => handleKey(event);
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);

  return {
    isOpen,
    word,
    next,
    count: found.length,
    /** 1부터 센다 */
    order: found.length && index + 1,
    current,
    moves,
    /** 방금 한꺼번에 바꾼 수. 본문을 더 고치거나 되돌리면 0 */
    replaced: replaced?.body === body ? replaced.count : 0,
    open,
    close,
    move,
    setNext,
    changeWord: (value: string) => {
      setWord(value);
      setReplaced(null);
      setMoves(moves + 1);
    },
    replaceOne: () => {
      if (!current) return;
      onReplace(replaceAll(body, [current], next));
      setAt(current.from + next.length);
      setMoves(moves + 1);
    },
    replaceEvery: () => {
      if (!current) return;
      const changed = replaceAll(body, found, next);
      onReplace(changed);
      setReplaced({ count: found.length, body: changed });
    },
  };
}
