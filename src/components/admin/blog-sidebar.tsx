"use client";

import { useTranslation } from "react-i18next";
import { SideFrame } from "@/components/editor/side-frame";
import { Icon, type IconName } from "@/components/icons";
import { goToGroup, useAdminSide } from "@/hooks/use-admin-side";
import { ABOUT_PATH, BLOG_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { settingsGroups } from "./blog/settings-groups";
import { SIDEBAR } from "./editor/sidebar-head";

/** 왼쪽 칸의 «블로그 관리». 글이 아니라 블로그를 고치는 화면을 모은다 */
export function BlogSidebar({ screen }: { screen: string }) {
  const { t } = useTranslation();
  const { seen } = useAdminSide();
  return (
    <SideFrame title={t("블로그 관리")} className={SIDEBAR}>
      <nav aria-label={t("블로그 관리")}>
        <Row icon="info" label={t("정보")} href={ABOUT_PATH} isCurrent={screen === "about"} />
        <Row icon="sliders" label={t("블로그 설정")} href={BLOG_PATH} onClick={() => goToGroup(0)} />
        {settingsGroups(t).map((name, index) => (
          <Row key={name} label={name} href={BLOG_PATH} onClick={() => goToGroup(index)} isCurrent={screen === "blog" && seen === index} />
        ))}
      </nav>
    </SideFrame>
  );
}

type RowProps = { /** 없으면 윗줄에 딸린 것으로 들여 쓴다 */ icon?: IconName; label: string; href: string; isCurrent?: boolean; onClick?: () => void };

const Row = ({ icon, label, isCurrent, ...props }: RowProps) => (
  <a
    {...props}
    title={label}
    aria-current={isCurrent ? "page" : undefined}
    className={cn("flex h-[26px] items-center gap-2 pr-3 text-[13px] transition-colors", icon ? "pl-4" : "pl-[38px]", isCurrent ? "bg-selected text-text-strong" : "hover:bg-hover active:bg-selected")}
  >
    {icon && <Icon name={icon} size={14} className="shrink-0 text-text-dim" />}
    <span className="truncate">{label}</span>
  </a>
);
