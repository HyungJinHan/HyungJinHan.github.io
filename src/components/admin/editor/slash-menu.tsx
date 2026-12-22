"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import type { Syntax } from "@/lib/admin/syntax";

const GAP = 2;

type SlashMenuProps = {
  items: Syntax[];
  active: number;
  /** / 를 쓴 줄 */
  line: number;
  field: RefObject<HTMLTextAreaElement | null>;
  onChoose: (item: Syntax) => void;
};

/** PC 는 쓰는 줄 바로 아래(자리가 없으면 위), 휴대폰은 도구 바로 위에 연다 */
export function SlashMenu({ items, active, line, field, onChoose }: SlashMenuProps) {
  const menu = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = menu.current;
    const row = field.current?.previousElementSibling?.children[line];
    const scroller = field.current?.parentElement?.parentElement;
    if (!box || !row || !scroller) return;
    const place = () => {
      const frame = scroller.getBoundingClientRect();
      const { top, bottom } = row.getBoundingClientRect();
      const height = box.offsetHeight + GAP;
      const isAbove = frame.bottom - bottom < height && top - frame.top > height;
      box.style.setProperty("--menu-top", `${(isAbove ? top - height : bottom + GAP) - frame.top}px`);
    };
    place();
    scroller.addEventListener("scroll", place, { passive: true });
    return () => scroller.removeEventListener("scroll", place);
  }, [items.length, line, field]);

  useEffect(() => {
    menu.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <div
      ref={menu}
      id="slash-menu"
      role="listbox"
      aria-label="문법 넣기"
      // 누르는 동안 입력칸이 초점을 잃으면 메뉴가 닫힌다
      onMouseDown={(event) => event.preventDefault()}
      className="thin-scroll absolute inset-x-2 bottom-1.5 z-10 max-h-[min(250px,80%)] animate-pop-in overflow-y-auto rounded-md border border-field-line bg-widget p-[5px] shadow-[0_4px_16px_rgb(0_0_0/.3)] lg:inset-x-auto lg:top-(--menu-top) lg:bottom-auto lg:left-14 lg:max-h-[310px] lg:w-[340px]"
    >
      {items.map((item, index) => (
        <Fragment key={item.name}>
          {items[index - 1]?.group !== item.group && (
            <div role="presentation" className="px-2.5 pt-[7px] pb-1 text-xs text-text-dim">
              {item.group}
            </div>
          )}
          <button
            type="button"
            role="option"
            id={`slash-${index}`}
            tabIndex={-1}
            aria-selected={index === active}
            onClick={() => onChoose(item)}
            className="flex h-11 w-full items-center gap-3 rounded px-2.5 text-left text-[15px] transition-colors hover:bg-hover aria-selected:bg-selected aria-selected:text-text-strong lg:h-8 lg:text-sm"
          >
            <span className="shrink-0">{item.name}</span>
            <span className="min-w-0 flex-1 truncate text-right font-mono text-xs text-text-dim">{item.short}</span>
          </button>
        </Fragment>
      ))}
    </div>
  );
}
