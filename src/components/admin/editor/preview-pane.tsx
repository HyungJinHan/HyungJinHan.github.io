"use client";

import { useEffect, useEffectEvent, useRef, type MouseEvent, type ReactNode, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { useIsDesktop } from "@/hooks/use-media";
import { usePreview } from "@/hooks/use-preview";
import type { PreviewSource } from "@/lib/admin/preview";
import { lineAtPoint, openAt, pointAt } from "@/lib/admin/reveal";
import { addedLines } from "@/lib/markdown/liquid";
import { PreviewContent } from "./preview-content";

const toPreviewLine = (body: string, line: number) => line + addedLines(body.split("\n").slice(0, line - 1).join("\n"));

/** 이 사이에 거의 같은 자리를 다시 누르면 두 번 누른 것으로 본다 */
const DOUBLE_TAP = { ms: 400, distance: 24 };

type PreviewPaneProps = {
  source: PreviewSource;
  /** 본문의 위와 아래에 나오는 것 */
  head: ReactNode;
  foot?: ReactNode;
  calendar?: ReactNode;
  /** 본문에서 커서가 있는 줄. 아직 고른 적이 없으면 null */
  caret: RefObject<number | null>;
  /** 본문에서 방금 누른 줄 */
  pointed: { line: number } | null;
  /** 열면서 바로 고칠 사진. 없으면 -1 */
  toOpen: number;
  onImage: (index: number, element: HTMLImageElement) => void;
  /** 고칠 줄을 골랐다 */
  onLine: (line: number) => void;
};

export function PreviewPane({ source, head, foot, calendar, caret, pointed, toOpen, onImage, onLine }: PreviewPaneProps) {
  const { t } = useTranslation();
  const preview = usePreview(source);
  const scroller = useRef<HTMLDivElement>(null);
  const isReady = preview !== null;

  const toPreview = useEffectEvent((line: number) => toPreviewLine(source.body, line));
  useEffect(() => {
    if (isReady && scroller.current && caret.current !== null) return openAt(scroller.current, toPreview(caret.current));
  }, [isReady, caret]);
  useEffect(() => {
    if (pointed && scroller.current) pointAt(scroller.current, toPreview(pointed.line));
  }, [pointed]);

  const openImage = useEffectEvent(onImage);
  useEffect(() => {
    const image = isReady && scroller.current?.querySelector<HTMLImageElement>(`img[data-image="${toOpen}"]`);
    if (!image) return;
    let stale = false;
    image.scrollIntoView({ block: "center" });
    // 다 받아야 크기를 안다. 받지 못해도 설명은 적을 수 있다
    image.decode().catch(() => {}).then(() => !stale && openImage(toOpen, image));
    return () => {
      stale = true;
    };
  }, [isReady, toOpen]);

  const isDesktop = useIsDesktop();
  const tap = useRef({ time: 0, x: 0, y: 0 });
  /** 휴대폰은 훑어보다 스치기 쉬워 두 번 눌러야 옮긴다 */
  const isMeant = ({ timeStamp: time, clientX: x, clientY: y }: MouseEvent) => {
    if (isDesktop) return true;
    const last = tap.current;
    const isSecond = time - last.time < DOUBLE_TAP.ms && Math.hypot(x - last.x, y - last.y) < DOUBLE_TAP.distance;
    tap.current = { time: isSecond ? 0 : time, x, y };
    return isSecond;
  };
  const pick = (event: MouseEvent) => {
    // 아직 다시 그리기 전이면 줄 번호가 본문과 어긋난다
    if (preview?.body !== source.body || !isMeant(event)) return;
    const shown = lineAtPoint(event.target as HTMLElement, event.clientY);
    if (shown === null) return;
    const lines = source.body.split("\n");
    const line = lines.findIndex((_, index) => toPreviewLine(source.body, index + 1) >= shown) + 1;
    onLine(line || lines.length);
  };

  return (
    <div ref={scroller} onClick={pick} className="h-full overflow-x-hidden overflow-y-auto px-5 pt-[18px] pb-10 lg:px-7 lg:pt-[22px]">
      {head}
      {preview?.error && (
        <p role="alert" className="mt-4 rounded-md border border-hash/50 px-3.5 py-2.5 text-sm text-hash">
          {preview.error}
        </p>
      )}
      {source.body.trim() ? (
        preview && (
          // 아직 다시 그리기 전이면 사진의 번호가 본문과 어긋난다
          <PreviewContent html={preview.html} isAbout={source.isAbout} calendar={calendar} onImage={(...image) => preview.body === source.body && onImage(...image)} />
        )
      ) : (
        <p className="mt-6 text-[15px] text-text-dim">{t("본문을 쓰면 블로그에 나올 모습이 여기에 보입니다.")}</p>
      )}
      {foot}
    </div>
  );
}
