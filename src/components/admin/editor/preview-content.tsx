"use client";

import type { MouseEvent } from "react";
import { PostContent } from "@/components/post/post-content";
import { hasKatex } from "@/lib/admin/preview";

/** 각주로 가는 링크는 주소의 # 을 바꾸므로 직접 옮긴다. # 뒤는 글 관리 화면이 쓴다 */
function followAnchor(event: MouseEvent<HTMLElement>) {
  const href = (event.target as HTMLElement).closest("a")?.getAttribute("href");
  if (!href?.startsWith("#")) return;
  event.preventDefault();
  const id = decodeURIComponent(href.slice(1));
  event.currentTarget.querySelector(`[id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "center" });
}

export const PreviewContent = ({ html }: { html: string }) => (
  <div onClickCapture={followAnchor}>
    {/* eslint-disable-next-line @next/next/no-css-tags -- 수식을 그릴 때만 받는다 */}
    {hasKatex(html) && <link rel="stylesheet" href="/katex/katex.min.css" precedence="default" />}
    <PostContent html={html} />
  </div>
);
