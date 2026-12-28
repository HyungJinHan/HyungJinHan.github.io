"use client";

import Link from "next/link";
import { Dialog, RadioGroup } from "radix-ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { CommandLine } from "@/components/terminal/command-line";
import { BottomPanel } from "@/components/ui/bottom-panel";
import { templateMenu } from "@/config/navigation";
import { site } from "@/config/site";
import { template, templateLinks } from "@/config/template";
import { useRootData, useSetting } from "@/hooks/use-root-data";
import { cn } from "@/lib/utils";
import { LANGUAGES } from "@/lib/languages";
import type { RootData } from "@/lib/preferences";
import { SHEET_ROW } from "./nav-style";
import { COLORS, THEMES } from "./settings-menu";

const LANGUAGE_NAMES = Object.fromEntries(site.languages.map((language) => [language, LANGUAGES[language].name]));
const SWATCHES = ["bg-syntax-keyword", "bg-syntax-string", "bg-syntax-function", "bg-syntax-number", "bg-hash"];

type SettingsSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 글 관리에만 있는 «도움말» 탭 */
  help?: ReactNode;
  /** 이 블로그를 만든 템플릿을 적는 탭 */
  hasCredit?: boolean;
};

/** 휴대폰 윗줄의 톱니. 창 버튼이 없어 화면 모양은 고르지 않는다 */
export const SettingsSheet = ({ help, hasCredit, ...props }: SettingsSheetProps) => {
  const { t } = useTranslation();
  return (
    <BottomPanel
      {...props}
      title={t("설정")}
      height={293}
      closeBelow={190}
      resize="fixed"
      tabs={[
        { label: t("밝기"), content: <BrightnessList /> },
        { label: t("색 테마"), content: <ColorList /> },
        ...(site.languages.length > 1 ? [{ label: t("언어"), content: <LanguageList /> }] : []),
        ...(help ? [{ label: t("도움말"), content: help }] : []),
        ...(hasCredit ? [{ label: t("템플릿"), content: <Credit /> }] : []),
      ]}
    />
  );
};

const Credit = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2">
      <div className="px-4 pb-1">
        <CommandLine command="credits" />
      </div>
      {templateMenu.map(({ icon, label, href }) => (
        <Dialog.Close key={href} asChild>
          <Link href={href} className={SHEET_ROW}>
            <Icon name={icon} className="text-text-dim" />
            {t(label)}
          </Link>
        </Dialog.Close>
      ))}
      <a href={templateLinks.repo} target="_blank" rel="noopener noreferrer" className={cn(SHEET_ROW, "font-mono text-link")}>
        <Icon name="code" className="text-text-dim" />
        <span className="flex-1">{template.name}</span>
        <Icon name="external" size={14} className="text-text-dim" />
      </a>
      <p className="px-4 pt-2.5 pb-1 text-[13px] leading-[1.6] break-keep text-text-dim">{t("이 블로그를 만든 템플릿입니다.")}</p>
    </div>
  );
};

const BrightnessList = () => {
  const { t } = useTranslation();
  return (
    <ChoiceList
      name="themeChoice"
      initial="auto"
      label={t("밝기")}
      command="theme"
      options={THEMES}
      renderNote={(option) => option === "auto" && <span className="font-sans text-[13px] text-text-dim">{t("기기 설정에 맞춤")}</span>}
    />
  );
};

function ColorList() {
  const { t } = useTranslation();
  const theme = useRootData("theme", "dark");
  return (
    <ChoiceList
      name="color"
      initial="one"
      label={t("색 테마")}
      command="theme --color"
      options={COLORS}
      renderNote={(option) => (
        // 이 두 속성이 있으면 그 테마의 색으로 칠해진다 (theme.css)
        <span aria-hidden="true" data-color={option} data-theme={theme} className="flex gap-[5px] rounded border border-line bg-editor px-[7px] py-[5px]">
          {SWATCHES.map((color) => (
            <span key={color} className={`size-2.5 rounded-xs ${color}`} />
          ))}
        </span>
      )}
    />
  );
}

const LanguageList = () => {
  const { t } = useTranslation();
  return (
    <ChoiceList
      name="language"
      initial={site.languages[0]}
      label={t("언어")}
      command="lang"
      options={LANGUAGE_NAMES}
      renderNote={(option) => option === site.languages[0] && <span className="font-sans text-[13px] text-text-dim">{t("기본", { context: "language" })}</span>}
      note={t("메뉴와 버튼이 바뀝니다. 글은 번역이 있으면 고른 언어로, 없으면 쓴 언어 그대로 보입니다.")}
    />
  );
};

type ChoiceName = "themeChoice" | "color" | "language";
type ChoiceListProps<K extends ChoiceName> = {
  name: K;
  initial: RootData[K];
  label: string;
  command: string;
  options: Partial<Record<RootData[K], string>>;
  renderNote: (option: RootData[K]) => ReactNode;
  /** 목록 아래의 안내 */
  note?: string;
};

function ChoiceList<K extends ChoiceName>({ name, initial, label, command, options, renderNote, note }: ChoiceListProps<K>) {
  const { t } = useTranslation();
  const [value, setValue] = useSetting(name, initial);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2">
      <div className="px-4 pb-1">
        <CommandLine command={command} />
      </div>
      <RadioGroup.Root aria-label={label} value={value} onValueChange={(next) => setValue(next as RootData[K])}>
        {(Object.entries(options) as [RootData[K], string][]).map(([option, text]) => (
          <RadioGroup.Item
            key={option}
            value={option}
            className="group flex h-11 w-full items-center px-4 font-mono text-[15px] text-text-dim data-[state=checked]:bg-selected data-[state=checked]:text-text-strong"
          >
            <span aria-hidden="true" className="w-[22px] text-left text-accent group-data-[state=unchecked]:invisible">
              &gt;
            </span>
            <span className="flex-1 text-left">{t(text)}</span>
            {renderNote(option)}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      {note && <p className="px-4 pt-2.5 pb-1 text-[13px] leading-[1.6] break-keep text-text-dim">{note}</p>}
    </div>
  );
}
