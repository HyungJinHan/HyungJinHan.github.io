"use client";

import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { filterStyle } from "@/components/ui/button";
import { FIELD } from "@/components/ui/field";
import { goToGroup, setSeenGroup, useAdminSide } from "@/hooks/use-admin-side";
import { useScrollValue } from "@/hooks/use-scroll";
import { glide, scrollBoxOf } from "@/lib/scroll-box";
import { cn } from "@/lib/utils";

/** 옮겨 간 묶음과 버튼 줄 사이 */
const GAP = 16;

type SettingsFinderProps = {
  /** 묶음마다 이름과, 지금 보이는 칸이 있는지 */
  groups: { name: string; isShown: boolean }[];
  /** 묶음이 차례대로 든 자리 */
  list: RefObject<HTMLDivElement | null>;
  query: string;
  onQuery: (query: string) => void;
};

/** 묶음으로 바로 가는 버튼과 찾는 칸. PC 는 한 줄이 위에 붙어 있고, 휴대폰은 버튼만 남는다 */
export function SettingsFinder({ groups, list, query, onQuery }: SettingsFinderProps) {
  const { t } = useTranslation();
  const bar = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState(-1);
  const [isMoving, setIsMoving] = useState(false);
  const stopWaiting = useRef<() => void>(undefined);
  const isSearching = query.trim() !== "";
  const seen = useScrollValue(() => (isMoving ? pressed : readGroup(bar.current, list.current, pressed)), 0);
  const current = isSearching ? -1 : seen;
  // 다른 묶음으로 내려갔으면 누른 것은 잊는다
  if (pressed !== -1 && pressed !== seen) setPressed(-1);

  useEffect(() => {
    const button = bar.current?.children[current] as HTMLElement | undefined;
    if (button) bar.current!.scrollTo({ left: button.offsetLeft - (bar.current!.clientWidth - button.offsetWidth) / 2 });
  }, [current]);

  const go = (index: number) => {
    // 첫 묶음은 화면의 제목부터 보이게 한다
    const top = index === 0 ? 0 : topBelow(bar.current!, list.current!.children[index] as HTMLElement);
    setPressed(index);
    // 옮겨 가는 동안 지나치는 버튼이 차례로 켜지지 않게 누른 것만 켜 둔다
    setIsMoving(true);
    stopWaiting.current?.();
    stopWaiting.current = glide(scrollBoxOf(list.current!), top, () => setIsMoving(false));
  };

  useEffect(() => () => stopWaiting.current?.(), []);

  // 왼쪽 칸에서 고른 묶음. 찾던 중이면 모두 보이게 한 다음 옮긴다
  const { wanted } = useAdminSide();
  const goWanted = useEffectEvent((index: number) => {
    if (isSearching) return onQuery("");
    go(index);
    goToGroup(undefined);
  });
  useEffect(() => {
    if (wanted === undefined) return;
    const frame = requestAnimationFrame(() => goWanted(wanted));
    return () => cancelAnimationFrame(frame);
  }, [wanted, isSearching]);

  useEffect(() => {
    setSeenGroup(current);
  }, [current]);

  return (
    <div className="max-lg:contents lg:sticky lg:top-0 lg:z-10 lg:mb-3 lg:flex lg:flex-row-reverse lg:items-center lg:justify-between lg:gap-4 lg:bg-editor">
      <input type="search" aria-label={t("설정 찾기")} placeholder={t("설정 찾기")} value={query} onChange={(event) => onQuery(event.target.value)} className={cn(FIELD, "lg:w-60 lg:min-w-40")} />
      <div
        ref={bar}
        role="group"
        aria-label={t("설정 묶음")}
        className="relative flex gap-1.5 overflow-x-auto [scrollbar-width:none] max-lg:sticky max-lg:top-(--top-bar) max-lg:z-10 max-lg:-mx-4 max-lg:mt-1.5 max-lg:mb-4 max-lg:border-b max-lg:bg-editor max-lg:px-4 max-lg:py-2 lg:min-w-0 lg:py-2.5"
      >
        {groups.map(({ name, isShown }, index) => (
          <button key={name} type="button" aria-current={index === current ? "location" : undefined} disabled={!isShown} onClick={() => go(index)} className={filterStyle}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

/** 위에 붙은 버튼 줄에 가리지 않는 자리. 휴대폰은 줄의 top 이 맨 윗줄의 높이다 */
function topBelow(bar: HTMLElement, group: HTMLElement) {
  const box = scrollBoxOf(group);
  const top = box === document.documentElement ? 0 : box.getBoundingClientRect().top;
  const line = top + (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight + GAP;
  return box.scrollTop + group.getBoundingClientRect().top - line;
}

/** 버튼 줄 바로 아래에 있는 묶음 */
function readGroup(bar: HTMLElement | null, list: HTMLElement | null, pressed: number) {
  if (!bar || !list) return 0;
  const line = bar.getBoundingClientRect().bottom + GAP * 2;
  const tops = Array.from(list.children, (group) => group.getBoundingClientRect().top);
  if (isAtEnd(list)) {
    // 끝에서는 더 올라오지 못하는 묶음이 여럿일 수 있어 누른 것을 먼저 본다
    return pressed !== -1 && tops[pressed] > 0 ? pressed : tops.length - 1;
  }
  return Math.max(0, tops.findLastIndex((top) => top <= line));
}

/** 내용이 화면보다 길고, 끝까지 내렸는지 */
function isAtEnd(list: HTMLElement) {
  const { scrollTop, clientHeight, scrollHeight } = scrollBoxOf(list);
  return scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 2;
}
