"use client";

import Giscus from "@giscus/react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { withBase } from "@/config/base-path";
import { absoluteUrl, type features } from "@/config/site";
import { usePathname } from "next/navigation";
import { isPostPath, originalPath } from "@/lib/posts/translation";
import { useRootData } from "@/hooks/use-root-data";

const GISCUS_ORIGIN = "https://giscus.app";

/** 댓글 화면은 giscus 가 다른 주소의 틀 안에 그린다. 모양은 src/app/comments.css 로 입힌다 */
type CommentsProps = { settings: NonNullable<typeof features.comments>; onCount: (count: number) => void };

export function Comments({ settings, onCount }: CommentsProps) {
  const { i18n } = useTranslation();
  const theme = useRootData("theme", "dark");
  const pathname = usePathname();
  const isTranslation = isPostPath(pathname) && originalPath(pathname) !== pathname;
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
      {...settings}
      repo={settings.repo as `${string}/${string}`}
      // 번역한 글의 댓글은 원본과 한곳에 모은다. 원본은 giscus 가 주소를 읽는 방식 그대로 이름을 만든다
      {...(isTranslation ? { mapping: "specific", term: new URL(withBase(originalPath(pathname)), location.href).pathname.slice(1) } : { mapping: "pathname" })}
      strict="0"
      reactionsEnabled="1"
      emitMetadata="1"
      inputPosition="bottom"
      lang={i18n.language}
      theme={absoluteUrl(`/comments/${color}-${theme}.css`)}
    />
  );
}
