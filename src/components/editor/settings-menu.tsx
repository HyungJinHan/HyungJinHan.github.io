"use client";

import { RadioGroup } from "radix-ui";
import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { CountBadge } from "@/components/ui/count-badge";
import { Menu } from "@/components/ui/menu";
import { MenuLink } from "@/components/ui/menu-link";
import { site } from "@/config/site";
import { template, templateLinks } from "@/config/template";
import { useSetting } from "@/hooks/use-root-data";
import type { RootData } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { ColorChoice } from "./color-choice";
import { LanguageMenu } from "./language-menu";

export const THEMES: Record<RootData["themeChoice"], string> = { auto: "자동", light: "밝게", dark: "어둡게" };
const SYSTEMS: Record<RootData["osChoice"], string> = { auto: "자동", mac: "맥", windows: "윈도우", linux: "리눅스" };

type SettingsMenuProps = {
  className: string;
  /** 새 버전이 있으면 톱니에 1 을 붙인다 */
  hasNews?: boolean;
  /** 쓰고 있는 템플릿 버전 */
  version: string;
  /** 맨 아래에 이 블로그를 만든 템플릿을 적는다 */
  hasCredit?: boolean;
  /** 메뉴 아래쪽의 템플릿 항목 */
  children?: ReactNode;
};

/** 왼쪽 메뉴 맨 아래의 톱니. 블로그와 글 관리가 함께 쓴다 */
export const SettingsMenu = ({ className, hasNews, version, hasCredit, children }: SettingsMenuProps) => {
  const { t } = useTranslation();
  return (
    <Menu
      label={hasNews ? t("설정, 새 버전 있음") : t("설정")}
      tip={t("설정")}
      side="right"
      className={cn(className, "relative data-[state=open]:text-text-strong")}
      icon={
        <>
          <Icon name="settings" size={22} />
          {hasNews && <CountBadge count={1} />}
        </>
      }
      width="w-[330px]"
    >
      <div className="divide-y px-2.5">
        <Choice name="themeChoice" initial="auto" label={t("밝기")} options={THEMES} />
        <Colors label={t("색 테마")} />
        <Choice name="osChoice" initial="auto" label={t("화면 모양")} options={SYSTEMS} />
      </div>
      {site.languages.length > 1 && (
        <>
          <div className="mx-2.5 border-t" />
          <LanguageMenu />
        </>
      )}
      {children && (
        <>
          <div className="mx-2.5 border-t" />
          <TemplateTitle version={version} />
          {children}
        </>
      )}
      {hasCredit && (
        <>
          <div className="mx-2.5 my-1 border-t" />
          <MenuLink icon={<Icon name="code" />} name={t("템플릿")} detail={template.name} href={templateLinks.repo} />
        </>
      )}
    </Menu>
  );
};

/** 템플릿 항목의 제목과 쓰고 있는 버전 */
export const TemplateTitle = ({ version }: { version: string }) => (
  <div className="flex items-baseline justify-between px-2.5 pt-2.5 pb-1 text-[13px] text-text-dim lg:text-xs">
    {template.name}
    <span className="font-mono">v{version}</span>
  </div>
);

const CHOICE_LABEL = "mb-[7px] text-xs text-text-dim";

function Colors({ label }: { label: string }) {
  const labelId = useId();
  return (
    <div className="py-2.5">
      <div id={labelId} className={CHOICE_LABEL}>
        {label}
      </div>
      <ColorChoice labelledBy={labelId} />
    </div>
  );
}

type ChoiceName = "themeChoice" | "osChoice";
type ChoiceProps<K extends ChoiceName> = {
  name: K;
  initial: RootData[K];
  label: string;
  options: Record<RootData[K], string>;
};

function Choice<K extends ChoiceName>({ name, initial, label, options }: ChoiceProps<K>) {
  const { t } = useTranslation();
  const labelId = useId();
  const [value, setValue] = useSetting(name, initial);
  return (
    <div className="py-2.5">
      <div id={labelId} className={CHOICE_LABEL}>
        {label}
      </div>
      <RadioGroup.Root
        aria-labelledby={labelId}
        orientation="horizontal"
        value={value}
        onValueChange={(next) => setValue(next as RootData[K])}
        className="flex rounded-md border border-field-line bg-field p-0.5"
      >
        {Object.entries<string>(options).map(([option, text]) => (
          <RadioGroup.Item
            key={option}
            value={option}
            className="h-[26px] flex-auto rounded text-[13px] text-text-dim transition-colors hover:text-text-strong data-[state=checked]:bg-selected data-[state=checked]:text-text-strong"
          >
            {t(text)}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
