"use client";

import { ErrorMessage } from "@/components/state/error-message";
import { site } from "@/config/site";
import "./globals.css";

const savedTheme = () => (typeof document === "undefined" ? "dark" : document.documentElement.dataset.theme);

/** 메뉴까지 멈췄을 때. 뼈대(layout)를 대신하므로 html 부터 다시 그린다 */
export default function GlobalError({ error }: { error: unknown }) {
  return (
    <html lang="ko-KR" data-theme={savedTheme()} suppressHydrationWarning>
      <body className="flex min-h-dvh items-center px-4">
        <title>{`문제가 생겼습니다 | ${site.title}`}</title>
        <ErrorMessage error={error} />
      </body>
    </html>
  );
}
