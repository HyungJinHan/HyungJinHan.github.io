"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";
import { MobileBar } from "./mobile-bar";

type Crumb = { label: ReactNode; href?: string };

type EditorPageProps = {
  title: ReactNode;
  isHome?: boolean;
  icon: ReactNode;
  crumbs: Crumb[];
  /** 위치 표시의 오른쪽 끝에 놓는 것 */
  beside?: ReactNode;
  /** 홈 탭을 함께 연다 (글 화면) */
  homeTab?: boolean;
  /** 넓은 화면에서 오른쪽에 두는 것 (목차 · 인기 태그) */
  aside?: ReactNode;
  /** 좁은 화면에서 오른쪽 칸을 감추지 않고 본문 아래에 놓는다 */
  stackAside?: boolean;
  /** 본문이 끝난 뒤 편집기 폭 전체에 놓는 아래 패널 */
  panel?: ReactNode;
  /** 본문을 화면 가운데에 놓고 아래 패널을 바닥에 붙인다 */
  centered?: boolean;
  /** 탭 이름을 VS Code 가 오류를 알릴 때처럼 붉게 한다 */
  hasProblem?: boolean;
  isLoading?: boolean;
  children: ReactNode;
};

const TAB = "flex h-tabs max-w-80 items-center gap-2 border-r border-t-2 px-3 text-[13px]";

/** 편집기 한 칸: 탭, 위치 표시, 본문, 오른쪽 칸 */
export function EditorPage({ title, isHome, icon, crumbs, beside, homeTab, aside, stackAside, panel, centered, hasProblem, isLoading, children }: EditorPageProps) {
  const { t } = useTranslation();
  const home = <Icon name="home" size={14} />;
  return (
    <div
      className={cn(
        centered &&
          "flex min-h-[calc(100dvh-var(--spacing-nav))] flex-col lg:min-h-[calc(100dvh-var(--spacing-title)-var(--spacing-dock))]",
      )}
    >
      <MobileBar title={isHome ? site.title : title} />
      {isLoading && <div aria-hidden="true" className="progress lg:hidden" />}
      <div className="sticky top-title z-10 hidden h-tabs bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex">
        {homeTab && (
          <Link href="/" className={cn(TAB, "border-t-transparent text-text-dim transition-colors hover:text-text-strong")}>
            {home}
            {t("홈")}
          </Link>
        )}
        <div className={cn(TAB, "border-t-accent bg-editor", hasProblem ? "text-hash" : "text-text-strong")}>
          {isHome ? home : icon}
          <span className="truncate">{title}</span>
          {hasProblem && <span className="text-xs">1</span>}
          {!isHome && (
            <Link href="/" aria-label={t("탭 닫기")} title={t("탭 닫기")} className="rounded transition-colors hover:bg-hover">
              <Icon name="close" size={14} />
            </Link>
          )}
        </div>
      </div>
      <div className="-mb-3 flex lg:mb-0">
        <nav aria-label={t("현재 위치")} className="min-w-0 flex-1 truncate px-4 py-3 text-sm text-text-dim lg:py-[5px] lg:text-[13px]">
          {[{ label: site.title, href: "/" }, ...crumbs].map(({ label, href }, index) => (
            <Fragment key={index}>
              {index > 0 && <span className="px-1 lg:px-2">›</span>}
              {href ? (
                <Link href={href} className="py-3 transition-colors hover:text-text-strong">
                  {label}
                </Link>
              ) : (
                <span aria-current="page">{label}</span>
              )}
            </Fragment>
          ))}
        </nav>
        {beside}
      </div>
      {isLoading && <div aria-hidden="true" className="progress max-lg:hidden" />}
      <div className={cn("@container", centered && "flex flex-1 items-center")}>
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-x-13 gap-y-7 px-4 pt-[18px] pb-10 sm:px-6 lg:pt-7 lg:pr-8 lg:pl-9 @min-[860px]:flex-row">
          <main className="min-w-0 flex-1">{children}</main>
          {aside && (
            <aside
              className={cn(
                "hover-scroll shrink-0 @min-[860px]:sticky @min-[860px]:top-[calc(var(--spacing-title)+var(--spacing-tabs)+20px)] @min-[860px]:block @min-[860px]:max-h-[calc(100dvh-var(--spacing-title)-var(--spacing-tabs)-var(--spacing-dock)-40px)] @min-[860px]:w-60 @min-[860px]:self-start @min-[860px]:overflow-y-auto",
                !stackAside && "hidden",
              )}
            >
              {aside}
            </aside>
          )}
        </div>
      </div>
      {panel}
    </div>
  );
}
