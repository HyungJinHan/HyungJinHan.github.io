"use client";

import { Fragment, useEffect, useRef, type ReactNode, type SyntheticEvent } from "react";
import { PostContent } from "@/components/post/post-content";
import { splitCalendar } from "@/lib/markdown/liquid";

/** 움직이는 그림이 없는 이모지는 글자 그대로 보인다 */
const toText = (image: HTMLImageElement) => image.closest("picture")?.replaceWith(image.alt);

const isEmoji = (target: EventTarget): target is HTMLImageElement => target instanceof HTMLImageElement && "emoji" in target.dataset;

/** 정보 화면의 본문. 블로그와 글 관리의 미리보기가 함께 쓴다 */
export function AboutContent({ html, calendar }: { html: string; calendar: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // 화면이 준비되기 전에 이미 받지 못한 그림은 onError 로 알 수 없다
    const images = box.current?.querySelectorAll<HTMLImageElement>("img[data-emoji]") ?? [];
    for (const image of images) if (image.complete && !image.naturalWidth) toText(image);
  }, [html]);
  const handleError = ({ target }: SyntheticEvent) => {
    if (isEmoji(target)) toText(target);
  };
  return (
    <div ref={box} onErrorCapture={handleError}>
      {splitCalendar(html).map((part, index) => (
        <Fragment key={index}>
          {index > 0 && <div className="mb-9">{calendar}</div>}
          <PostContent html={part} className="about-content" />
        </Fragment>
      ))}
    </div>
  );
}
