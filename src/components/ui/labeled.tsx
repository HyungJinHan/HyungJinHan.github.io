"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

type LabeledProps = { as: "nav" | "section" | "div"; role?: "img"; /** 화면을 읽어 주는 말 */ label: string; className?: string; children: ReactNode };

/** 서버 컴포넌트에서 이름을 붙인 묶음을 만들 때 쓴다 */
export function Labeled({ as: Tag, label, ...props }: LabeledProps) {
  const { t } = useTranslation();
  return <Tag aria-label={t(label)} {...props} />;
}
