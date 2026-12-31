"use client";

import { useTranslation } from "react-i18next";
import { CLOSE, TAB } from "@/components/editor/tab-bar";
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

/** 열어 둔 탭을 닫고 글 목록으로 간다. 쓰던 글은 이 브라우저에 남는다 */
export function CloseTab() {
  const { t } = useTranslation();
  return (
    <a href={LIST_PATH} aria-label={t("탭 닫기")} title={t("탭 닫기")} className={CLOSE}>
      <Icon name="close" size={14} />
    </a>
  );
}
