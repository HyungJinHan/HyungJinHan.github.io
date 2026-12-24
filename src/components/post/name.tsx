"use client";

import { useTranslation } from "react-i18next";
import { nameOf } from "@/lib/i18n";

/** 카테고리나 태그의 이름. 방문자가 언어를 바꾸면 이 자리만 바뀐다. 여럿이면 이어 적는다 */
export function Name({ of }: { of: string | string[] }) {
  const { i18n } = useTranslation();
  return [of].flat().map((name) => nameOf(name, i18n.language)).join(" / ");
}
