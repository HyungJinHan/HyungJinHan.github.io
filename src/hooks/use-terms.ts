"use client";

import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useShell } from "@/components/editor/shell-context";
import { toTerms } from "@/lib/posts/terms";

/** 고른 언어로 부르는 카테고리와 태그 전부 */
export function useTerms() {
  const { folders, tags } = useShell();
  const { language } = useTranslation().i18n;
  return useMemo(() => toTerms(folders, tags, language), [folders, tags, language]);
}
