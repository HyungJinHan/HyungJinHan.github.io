"use client";

import { usePreview } from "@/hooks/use-preview";
import { titleOf, type PostDocument } from "@/lib/admin/document";
import { PreviewContent } from "./preview-content";

type PreviewPaneProps = { document: PostDocument; onImage: (index: number, element: HTMLImageElement) => void };

export function PreviewPane({ document, onImage }: PreviewPaneProps) {
  const preview = usePreview(document);
  return (
    <div className="thin-scroll h-full overflow-x-hidden overflow-y-auto px-5 pt-[18px] pb-10 lg:px-7 lg:pt-[22px]">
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
