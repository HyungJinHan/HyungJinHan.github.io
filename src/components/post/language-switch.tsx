"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useLanguage } from "@/hooks/use-language";
import type { Language } from "@/lib/languages";

type LanguageSwitchProps = { current: Language; /** 언어마다 다른 이 글의 주소 */ urls: Partial<Record<Language, string>> };

/** 보고 있는 글이 고른 언어로도 있으면 그 글로 옮긴다 */
export function LanguageSwitch({ current, urls }: LanguageSwitchProps) {
  const router = useRouter();
  const [language] = useLanguage();
  useEffect(() => {
    // 처음 그릴 때의 language 는 아직 기본 언어다. 고른 언어는 html 에 먼저 적혀 있다
    const chosen = document.documentElement.dataset.language as Language;
    const url = urls[chosen];
    if (chosen !== current && url) router.replace(url + location.search, { scroll: false });
  }, [language, current, urls, router]);
  return null;
}
