"use client";

import { useEffect, useState } from "react";
import { usePhotos } from "./use-photos";
import { renderPreview, type PreviewSource } from "@/lib/admin/preview";

type Preview = { html: string; /** 그린 본문 */ body: string; error?: string };

/** 쓰는 동안에는 잠깐 멈출 때마다 다시 그린다 */
const WAIT = 120;

/** 처음 그리기 전에는 null. 잘못 쓴 문법이 있으면 마지막으로 그린 것을 두고 이유를 알린다 */
export function usePreview({ body, imagePath, math, mermaid, isAbout }: PreviewSource) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const photos = usePhotos();
  const shown = preview !== null;
  useEffect(() => {
    let stale = false;
    const timer = setTimeout(
      () =>
        renderPreview({ body, imagePath, math, mermaid, isAbout }).then(
          (html) => !stale && setPreview({ html, body }),
          (error: Error) => !stale && setPreview((last) => ({ html: last?.html ?? "", body: last?.body ?? "", error: error.message })),
        ),
      shown ? WAIT : 0,
    );
    return () => {
      stale = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 처음 그린 것은 다시 그릴 이유가 아니다
  }, [body, imagePath, math, mermaid, isAbout, photos]);
  return preview;
}
