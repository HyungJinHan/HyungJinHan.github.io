"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { LABEL } from "@/components/memo/labels";
import { PostContent } from "@/components/post/post-content";
import { AboutContent } from "@/components/section/about-content";
import { withBase, withBaseInHtml } from "@/config/base-path";
import { hasKatex } from "@/lib/admin/preview";
import type { MemoField } from "@/lib/connect-memo";

/** 각주로 가는 링크는 주소의 # 을 바꾸므로 직접 옮긴다. # 뒤는 글 관리 화면이 쓴다 */
function followAnchor(event: MouseEvent<HTMLElement>) {
  // 손가락으로 누른 각주는 그 자리에 떴다
  if (event.defaultPrevented) return;
  const href = (event.target as HTMLElement).closest("a")?.getAttribute("href");
  if (!href?.startsWith("#")) return;
  event.preventDefault();
  const id = decodeURIComponent(href.slice(1));
  event.currentTarget.querySelector(`[id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "center" });
}

/** 연결 안내 글의 붙여 넣는 칸은 블로그에서만 채워진다. 미리보기에서는 메모 칸과 같은 모양으로 자리를 보인다 */
const showMemoSlots = (html: string, nameOf: (field: MemoField) => string) =>
  html.replace(/(<div[^>]*) data-memo="(\w+)"/g, (tag, before: string, field: string) => (field in LABEL ? `${before} data-note="${nameOf(field as MemoField)}"` : tag));

const findImage = (target: EventTarget) => (target as HTMLElement).closest<HTMLImageElement>("img[data-image]");

type PreviewContentProps = {
  html: string;
  isAbout?: boolean;
  /** 정보 화면의 글 기록 */
  calendar?: ReactNode;
  /** 본문에 적은 사진을 눌렀다. 주지 않으면 크게 보기만 된다 */
  onImage?: (index: number, element: HTMLImageElement) => void;
};

export function PreviewContent({ html, isAbout, calendar, onImage }: PreviewContentProps) {
  const { t } = useTranslation();
  const box = useRef<HTMLDivElement>(null);
  const [badge, setBadge] = useState<{ top: number; right: number } | null>(null);

  const shown = useMemo(() => showMemoSlots(withBaseInHtml(html), (field) => t(LABEL[field])), [html, t]);

  const open = (event: MouseEvent | KeyboardEvent) => {
    const image = onImage && findImage(event.target);
    if (!image) return false;
    event.preventDefault();
    event.stopPropagation();
    setBadge(null);
    onImage(Number(image.dataset.image), image);
    return true;
  };
  const follow = (event: MouseEvent) => {
    const image = onImage && findImage(event.target);
    if (!image || !box.current) return setBadge(null);
    const area = box.current.getBoundingClientRect();
    const { top, right } = image.getBoundingClientRect();
    setBadge({ top: top - area.top + 8, right: area.right - right + 8 });
  };

  return (
    <div
      ref={box}
      onClickCapture={open}
      onClick={followAnchor}
      onKeyDownCapture={(event) => event.key === "Enter" && open(event)}
      onMouseOver={follow}
      onMouseLeave={() => setBadge(null)}
      className="relative [&_img[data-image]]:cursor-pointer!"
    >
      {/* 수식을 그릴 때만 받는다. precedence 를 주면 받는 동안 React 가 화면을 멈춰, 그때 친 글자가 사라진다 */}
      {hasKatex(html) && <link rel="stylesheet" href={withBase("/katex/katex.min.css")} />}
      {isAbout ? <AboutContent html={shown} calendar={calendar} /> : <PostContent html={shown} />}
      {badge && (
        <span
          aria-hidden="true"
          style={badge}
          className="pointer-events-none absolute flex h-7 items-center gap-1.5 rounded border border-field-line bg-widget px-2.5 text-[13px] text-text-strong [@media(hover:none)]:hidden"
        >
          <Icon name="pen" size={14} />
          {t("꾸미기")}
        </span>
      )}
    </div>
  );
}
