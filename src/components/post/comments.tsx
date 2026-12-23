"use client";

import Giscus from "@giscus/react";
import { useEffect } from "react";
import { absoluteUrl, site } from "@/config/site";
import { useRootData } from "@/hooks/use-root-data";

const GISCUS_ORIGIN = "https://giscus.app";

/** 댓글 화면은 giscus 가 다른 주소의 틀 안에 그린다. 모양은 src/app/comments.css 로 입힌다 */
export function Comments({ onCount }: { onCount: (count: number) => void }) {
  const theme = useRootData("theme", "dark");
  const color = useRootData("color", "one");

  useEffect(() => {
    const receive = ({ origin, data }: MessageEvent) => {
      if (origin !== GISCUS_ORIGIN) return;
      const discussion = data?.giscus?.discussion;
      if (discussion) onCount(discussion.totalCommentCount + discussion.totalReplyCount);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [onCount]);

  return (
    <Giscus
      {...site.comments}
      mapping="pathname"
      strict="0"
      reactionsEnabled="1"
      emitMetadata="1"
      inputPosition="bottom"
      lang="ko"
      theme={absoluteUrl(`/comments/${color}-${theme}.css`)}
    />
  );
}
