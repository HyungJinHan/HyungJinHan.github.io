"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { shortOf, type Syntax } from "@/lib/admin/syntax";
import { cn } from "@/lib/utils";

const GAP = 2;

type SlashMenuProps = {
  /** / 뒤에 이어서 쓴 글자 */
  query: string;
  items: Syntax[];
  active: number;
  /** / 를 쓴 줄 */
  line: number;
  field: RefObject<HTMLTextAreaElement | null>;
  onChoose: (item: Syntax) => void;
};

/** PC 는 쓰는 줄 바로 아래(자리가 없으면 위), 휴대폰은 도구 바로 위에 연다 */
export function SlashMenu({ query, items, active, line, field, onChoose }: SlashMenuProps) {
  const { t } = useTranslation();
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
      // 누르는 동안 입력칸이 초점을 잃으면 메뉴가 닫힌다
      onMouseDown={(event) => event.preventDefault()}
      className="absolute inset-x-2 bottom-1.5 z-10 flex max-h-[min(250px,80%)] animate-pop-in flex-col rounded-md border border-field-line bg-widget shadow-[0_4px_16px_rgb(0_0_0/.3)] lg:inset-x-auto lg:top-(--menu-top) lg:bottom-auto lg:left-14 lg:max-h-[310px] lg:w-[340px]"
    >
      <div className="flex h-11 shrink-0 items-center gap-[9px] border-b px-3.5 text-[15px] text-text-dim lg:h-9 lg:text-sm">
        <Icon name="search" size={15} />
        <span className={cn("min-w-0 flex-1 truncate", query && "text-text-strong")}>{query || t("이어서 입력해 찾기. 예: 표, 화살표")}</span>
        {query && items.length > 0 && <span className="text-xs">{t("{{count}}개", { count: items.length })}</span>}
      </div>
      {items.length === 0 && (
        <p role="status" className="px-3 py-[18px] text-center text-sm leading-relaxed text-text-dim">
          {t("찾는 문법이 없습니다.")}
          <br />
          {t("지우고 다시 입력해 보세요.")}
        </p>
      )}
      {items.length > 0 && (
        <div id="slash-menu" role="listbox" aria-label={t("문법 넣기")} className="min-h-0 overflow-y-auto p-[5px]">
          {items.map((item, index) => (
            <Fragment key={item.name}>
              {items[index - 1]?.group !== item.group && (
                <div role="presentation" className="px-2.5 pt-[7px] pb-1 text-xs text-text-dim">
                  {t(item.group)}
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
                <span className="shrink-0">{t(item.name, { context: "syntax" })}</span>
                <span className="min-w-0 flex-1 truncate text-right font-mono text-xs text-text-dim">{shortOf(item)}</span>
              </button>
            </Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
