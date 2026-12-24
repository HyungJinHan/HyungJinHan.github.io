"use client";

import { useLayoutEffect } from "react";
import { useTranslation } from "react-i18next";
import { ErrorMessage } from "@/components/state/error-message";
import { site } from "@/config/site";
import { defaultLanguage } from "@/lib/i18n";
import { LANGUAGES } from "@/lib/languages";
import { restorePreferences } from "@/lib/preferences";
import "./globals.css";

const savedTheme = () => (typeof document === "undefined" ? "dark" : document.documentElement.dataset.theme);

/** 메뉴까지 멈췄을 때. 뼈대(layout)를 대신하므로 html 부터 다시 그린다 */
export default function GlobalError({ error }: { error: unknown }) {
  const { t } = useTranslation();
  useLayoutEffect(restorePreferences, []);
  return (
    <html lang={LANGUAGES[defaultLanguage].tag} data-theme={savedTheme()} suppressHydrationWarning>
      <body className="flex min-h-dvh items-center px-4">
        <title>{t("문제가 생겼습니다 | {{title}}", { title: site.title })}</title>
        <ErrorMessage error={error} />
      </body>
    </html>
  );
}
