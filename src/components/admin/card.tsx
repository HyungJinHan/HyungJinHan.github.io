import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { withBase } from "@/config/base-path";
import { cn } from "@/lib/utils";

/** 로그인하기 전에 나오는 화면들의 틀 */
export const Card = ({ wide, children }: { wide?: boolean; children: ReactNode }) => (
  <main className="flex min-h-dvh items-center justify-center px-safe py-8">
    <div className={cn("w-full px-5 lg:rounded-lg lg:border lg:bg-shell lg:p-8", wide ? "lg:w-[520px]" : "lg:w-[420px]")}>{children}</div>
  </main>
);

export const Title = ({ children }: { children: ReactNode }) => (
  <h1 className="mt-[18px] mb-1.5 text-2xl leading-snug font-medium text-heading">{children}</h1>
);

export const Detail = ({ children }: { children: ReactNode }) => (
  <p className="mb-[22px] text-[15px] leading-relaxed text-text-dim">{children}</p>
);

/** 화면 이동이 아니라 새로 여는 링크. 블로그의 광고 스크립트가 글 관리 화면과 섞이지 않는다 */
export const BackToBlog = () => {
  const { t } = useTranslation();
  return (
    <a href={withBase("/")} className="mt-1.5 flex h-11 items-center justify-center text-sm text-link">
      {t("블로그로 돌아가기")}
    </a>
  );
};
