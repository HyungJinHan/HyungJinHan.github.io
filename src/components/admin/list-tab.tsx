"use client";

import { useTranslation } from "react-i18next";
import { TAB } from "@/components/editor/tab-bar";
import { Icon } from "@/components/icons";
import { LIST_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";

/** 다른 화면을 열어도 맨 앞에 남는 탭. 블로그의 홈 탭과 같다 */
export function ListTab() {
  const { t } = useTranslation();
  return (
    <a href={LIST_PATH} className={cn(TAB, "shrink-0 border-t-transparent text-text-dim transition-colors hover:text-text-strong")}>
      <Icon name="list" size={14} />
      {t("글 목록")}
    </a>
  );
}
