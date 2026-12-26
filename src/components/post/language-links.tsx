"use client";

import Link from "next/link";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/hooks/use-language";
import { LANGUAGES, type Language } from "@/lib/languages";

type LanguageLinksProps = { current: Language; /** 언어마다 다른 이 화면의 주소 */ urls: Partial<Record<Language, string>> };

/** 다른 언어의 첫 화면으로 가는 링크. 누른 언어는 톱니 메뉴에서 고른 것과 같이 남는다 */
export function LanguageLinks({ current, urls }: LanguageLinksProps) {
  const { t } = useTranslation();
  const [, setLanguage] = useLanguage();
  const others = (Object.entries(urls) as [Language, string][]).filter(([language]) => language !== current);
  return (
    <nav aria-label={t("언어")} className="shrink-0 px-4 py-3 text-sm text-text-dim lg:py-[5px] lg:text-[13px]">
      {others.map(([language, url], index) => (
        <Fragment key={language}>
          {index > 0 && (
            <span aria-hidden="true" className="px-2">
              |
            </span>
          )}
          <Link
            href={url}
            lang={LANGUAGES[language].tag}
            hrefLang={LANGUAGES[language].tag}
            onClick={() => setLanguage(language)}
            // 언어를 바꾸면 LanguageSwitch 가 그 화면으로 옮긴다. 두 번 옮기지 않게 한다
            onNavigate={(event) => event.preventDefault()}
            className="py-3 transition-colors hover:text-text-strong"
          >
            {LANGUAGES[language].name}
          </Link>
        </Fragment>
      ))}
    </nav>
  );
}
