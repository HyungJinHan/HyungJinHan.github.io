"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useNearScreen } from "@/hooks/use-near-screen";

/** 긴 목록에서 한 번에 그리는 수. 많아도 늦게 열리지 않는다 */
export const PAGE = 50;

/** 목록의 끝에 놓는다. 가까이 내려오면 한 번 부른다. 더 그린 뒤에도 쓰려면 key 를 바꾼다 */
export function More({ onNear }: { onNear: () => void }) {
  const end = useRef<HTMLDivElement>(null);
  const near = useNearScreen(end);
  const show = useEffectEvent(onNear);
  useEffect(() => {
    if (near) show();
  }, [near]);
  return <div ref={end} aria-hidden="true" className="h-px" />;
}

/** 화면마다 그려 둔 수. 글을 읽고 돌아왔을 때 보던 자리까지 그려져 있게 한다 */
const drawn = new Map<string, number>();

/** 내리면 PAGE 개씩 더 보이는 목록. name 이 바뀌면 처음부터 센다 */
export function usePaged<T>(items: T[], name: string) {
  const [, redraw] = useState(0);
  const count = drawn.get(name) ?? PAGE;
  const showMore = () => {
    drawn.set(name, count + PAGE);
    redraw(count);
  };
  return { shown: items.slice(0, count), more: count < items.length && <More key={name + count} onNear={showMore} /> };
}
