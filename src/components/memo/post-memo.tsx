"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { FIELD } from "@/components/ui/field";
import { loadNotes, saveNotes } from "@/lib/post-memo";
import { cn } from "@/lib/utils";
import { MemoRow } from "./memo-row";
import { MemoWindow } from "./memo-window";

const SLOT = "article [data-note]";
type Slot = { name: string; element: HTMLElement };
const findSlots = (): Slot[] =>
  [...document.querySelectorAll<HTMLElement>(SLOT)].flatMap((element) => {
    const name = element.dataset.note?.trim();
    return name ? [{ name, element }] : [];
  });

const noChanges = () => () => {};
const firstSlot = () => document.querySelector(SLOT);

/** 글쓴이가 둔 칸에 읽는 사람이 적는 메모. 글마다 따로 남고, 이름이 같은 칸은 함께 바뀐다 */
export default function PostMemo({ url }: { url: string }) {
  // 다른 글에서 옮겨 오면 이 글이 놓인 뒤에 다시 찾는다
  const first = useSyncExternalStore(noChanges, firstSlot);
  const slots = useMemo(() => (first ? findSlots() : []), [first]);
  const [notes, setNotes] = useState(() => loadNotes(url));
  useEffect(() => {
    saveNotes(url, notes);
  }, [url, notes]);
  return (
    <>
      {slots.map(({ name, element }, index) =>
        createPortal(
          <textarea
            rows={1}
            aria-label={name}
            value={notes[name] ?? ""}
            onChange={(event) => setNotes((before) => ({ ...before, [name]: event.target.value }))}
            className={cn(FIELD, "field-sizing-content h-auto min-h-11 min-w-[min(12rem,100%)] flex-1 resize-none py-[9px] leading-6 font-normal lg:h-auto lg:min-h-[34px] lg:py-[5px] lg:leading-[22px]")}
          />,
          element,
          index,
        ),
      )}
      <MemoWindow onClear={() => setNotes({})}>
        {[...new Set(slots.map(({ name }) => name))].map((name) => (
          <MemoRow key={name} name={name} value={notes[name]} />
        ))}
      </MemoWindow>
    </>
  );
}
