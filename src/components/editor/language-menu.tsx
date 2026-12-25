"use client";

import { Popover, RadioGroup } from "radix-ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { POPOVER } from "@/components/ui/menu";
import { site } from "@/config/site";
import { useLanguage } from "@/hooks/use-language";
import { LANGUAGES, type Language } from "@/lib/languages";
import { cn } from "@/lib/utils";
import { MENU_ITEM } from "./nav-style";

/** 톱니 메뉴의 언어 한 줄. 자주 바꾸지 않아 접어 두고, 누르면 옆에 고를 언어를 보인다 */
export function LanguageMenu() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useLanguage();
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className={cn(MENU_ITEM, "my-1 data-[state=open]:bg-selected")}>
        <Icon name="globe" />
        {/* 화면의 언어를 읽지 못해도 찾을 수 있게 영어를 함께 적는다 */}
        <span className="flex-1">{language === "en" ? t("언어") : `${t("언어")} · Language`}</span>
        <span lang={LANGUAGES[language].tag} className="text-text-strong">
          {LANGUAGES[language].name}
        </span>
        <Icon name="chevron" size={14} className="-ml-1 text-text-dim" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content aria-label={t("언어")} side="right" align="end" sideOffset={10} collisionPadding={8} className={cn(POPOVER, "w-[232px] p-1")}>
          <RadioGroup.Root aria-label={t("언어")} value={language} onValueChange={(next) => setLanguage(next as Language)}>
            {site.languages.map((option) => (
              <RadioGroup.Item
                key={option}
                value={option}
                lang={LANGUAGES[option].tag}
                // 마우스로 고르면 닫는다. 방향키는 지나가는 것마다 고르게 되어 닫지 않는다 (그때는 detail 이 0)
                onClick={({ detail }) => detail > 0 && setOpen(false)}
                className={cn(MENU_ITEM, "data-[state=checked]:text-text-strong")}
              >
                <span className="flex-1">{LANGUAGES[option].name}</span>
                <RadioGroup.Indicator>
                  <Icon name="check" size={16} className="text-accent" />
                </RadioGroup.Indicator>
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
          <p className="mt-1 border-t px-2.5 pt-2 pb-1.5 text-xs leading-normal break-keep text-text-dim">{t("메뉴와 버튼이 바뀝니다. 글은 번역이 있으면 고른 언어로, 없으면 쓴 언어 그대로 보입니다.")}</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
