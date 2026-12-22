import { JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { preferenceScript } from "@/lib/preferences";

const mono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"] });

/** 모든 화면의 html 바깥 틀 */
export function HtmlDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="ko-KR" className={mono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferenceScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
