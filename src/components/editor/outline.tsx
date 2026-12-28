"use client";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Toc } from "@/components/post/toc";
import { OutlineSkeleton } from "@/components/state/post-skeleton";
import type { TocItem } from "@/lib/markdown/toc";
import { useShell } from "./shell-context";
import { SideSection } from "./side-section";

/** 긴 글에서도 탐색기의 글 목록이 남게 한다. 한 번에 10줄까지 보인다 */
const BOX = "max-h-[min(266px,30dvh)] overflow-x-hidden overflow-y-auto";

/** PC 왼쪽 칸의 «개요». 보고 있는 글의 제목들 */
export function Outline() {
  const { t } = useTranslation();
  const { outline } = useShell();
  if (!outline || outline.length === 0) return null;
  return (
    <SideSection title={t("개요")} defaultOpen>
      {outline === "loading" ? <OutlineSkeleton className={BOX} /> : <Toc key={outline[0].id} look="side" items={outline} className={`hover-scroll ${BOX}`} />}
    </SideSection>
  );
}

/** 글 화면이 떠 있는 동안 «개요»에 제목을 넘긴다 */
export function ShowOutline({ items }: { items: TocItem[] | "loading" }) {
  const { addOutline } = useShell();
  useEffect(() => {
    return addOutline(items);
  }, [items, addOutline]);
  return null;
}
