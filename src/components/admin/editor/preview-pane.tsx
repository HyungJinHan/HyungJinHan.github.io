"use client";

import { useEffect, useEffectEvent, useRef, type RefObject } from "react";
import { usePreview } from "@/hooks/use-preview";
import { titleOf, type PostDocument } from "@/lib/admin/document";
import { openAt, pointAt } from "@/lib/admin/reveal";
import { addedLines } from "@/lib/markdown/liquid";
import { PreviewContent } from "./preview-content";

type PreviewPaneProps = {
  document: PostDocument;
  /** 본문에서 커서가 있는 줄. 아직 고른 적이 없으면 null */
  caret: RefObject<number | null>;
  /** 본문에서 방금 누른 줄 */
  pointed: { line: number } | null;
  /** 열면서 바로 고칠 사진. 없으면 -1 */
  toOpen: number;
  onImage: (index: number, element: HTMLImageElement) => void;
};

export function PreviewPane({ document, caret, pointed, toOpen, onImage }: PreviewPaneProps) {
  const preview = usePreview(document);
  const scroller = useRef<HTMLDivElement>(null);
  const isReady = preview !== null;

  const toPreview = useEffectEvent((line: number) => line + addedLines(document.body.split("\n").slice(0, line - 1).join("\n")));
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

  return (
    <div ref={scroller} className="thin-scroll h-full overflow-x-hidden overflow-y-auto px-5 pt-[18px] pb-10 lg:px-7 lg:pt-[22px]">
      <h2 className="mb-1 text-2xl leading-[1.35] font-bold text-heading lg:text-[28px]">{titleOf(document)}</h2>
      <p className="text-[15px] text-text-dim">{document.description}</p>
      {preview?.error && (
        <p role="alert" className="mt-4 rounded-md border border-hash/50 px-3.5 py-2.5 text-sm text-hash">
          {preview.error}
        </p>
      )}
      {document.body.trim() ? (
        preview && (
          // 아직 다시 그리기 전이면 사진의 번호가 본문과 어긋난다
          <PreviewContent html={preview.html} onImage={(...image) => preview.body === document.body && onImage(...image)} />
        )
      ) : (
        <p className="mt-6 text-[15px] text-text-dim">본문을 쓰면 블로그에 나올 모습이 여기에 보입니다.</p>
      )}
    </div>
  );
}
