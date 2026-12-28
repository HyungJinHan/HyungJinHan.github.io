"use client";

import { useTranslation } from "react-i18next";
import { SideFrame } from "@/components/editor/side-frame";
import { Bone } from "@/components/state/bone";
import { SIDEBAR } from "../editor/sidebar-head";

const WIDTHS = [62, 84, 70, 78, 56, 88];

/** 글을 받아 오는 동안의 «변경 사항» 옆 칸 */
export const ChangesSkeleton = () => {
  const { t } = useTranslation();
  return (
    <SideFrame inert title={t("변경 사항")} className={SIDEBAR}>
      <div className="space-y-[18px] px-5 pt-2.5">
        {WIDTHS.map((width) => (
          <Bone key={width} className="h-2.5" width={width} />
        ))}
      </div>
    </SideFrame>
  );
};
