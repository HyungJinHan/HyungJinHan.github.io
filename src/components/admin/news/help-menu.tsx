"use client";

import { Dialog, Popover } from "radix-ui";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { MENU_ITEM, SHEET_ROW } from "@/components/editor/nav-style";
import { SettingsMenu } from "@/components/editor/settings-menu";
import { SettingsSheet } from "@/components/editor/settings-sheet";
import { Icon, type IconName } from "@/components/icons";
import { CommandLine } from "@/components/terminal/command-line";
import { CountBadge } from "@/components/ui/count-badge";
import { templateLinks } from "@/config/template";
import { CONTACT_PATH, RELEASES_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { useTemplateNews } from "./template-news";

/** PC 의 톱니. 설정 아래에 템플릿의 소식과 도움말을 둔다 */
export function AdminSettings({ className }: { className: string }) {
  const { t } = useTranslation();
  const { installed, newer } = useTemplateNews();
  return (
    <SettingsMenu className={className} hasNews={newer !== null} version={installed}>
      <HelpItems Close={Popover.Close} className={MENU_ITEM} />
      {newer && (
        <div className="mx-2.5 mt-1.5 flex min-h-10 items-center justify-between border-t pt-1.5 text-[13px]">
          {t("새 버전이 나왔습니다")}
          <Popover.Close asChild>
            <a href={RELEASES_PATH} className="min-h-[26px] text-syntax-number hover:underline">
              {t("{{version}} 보기", { version: newer.version })}
            </a>
          </Popover.Close>
        </div>
      )}
    </SettingsMenu>
  );
}

/** 휴대폰의 톱니. 설정 옆 탭에 템플릿의 소식과 도움말을 둔다 */
export function AdminGear({ className }: { className: string }) {
  const { t } = useTranslation();
  const { newer } = useTemplateNews();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={newer ? t("설정, 새 버전 있음") : t("설정")}
        onClick={() => setIsOpen(true)}
        className={cn(className, "relative")}
      >
        <Icon name="settings" size={21} />
        {newer && <CountBadge count={1} />}
      </button>
      <SettingsSheet open={isOpen} onOpenChange={setIsOpen} help={<HelpList />} />
    </>
  );
}

function HelpList() {
  const { t } = useTranslation();
  const { installed, newer } = useTemplateNews();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2">
      <div className="relative px-4 pb-1">
        <CommandLine command="help" />
        <span className="absolute right-4 bottom-1 font-mono text-[13px] leading-6 text-text-dim">v{installed}</span>
      </div>
      {newer && (
        <Dialog.Close asChild>
          <a href={RELEASES_PATH} className={cn(SHEET_ROW, "bg-selected text-text-strong")}>
            <Icon name="upload" className="rotate-180 text-syntax-number" />
            <span className="flex-1">{t("새 버전이 나왔습니다")}</span>
            <span className="font-mono text-syntax-number">v{newer.version}</span>
          </a>
        </Dialog.Close>
      )}
      <HelpItems Close={Dialog.Close} className={SHEET_ROW} />
    </div>
  );
}

function HelpItems({ Close, className }: { Close: typeof Popover.Close | typeof Dialog.Close; className: string }) {
  const { t } = useTranslation();
  return (
    <>
      <Close asChild>
        <a href={RELEASES_PATH} className={className}>
          <Icon name="news" />
          {t("릴리스 노트")}
        </a>
      </Close>
      <HelpLink icon="info" href={templateLinks.home} className={className}>
        {t("사용 안내")}
      </HelpLink>
      <Close asChild>
        <a href={CONTACT_PATH} className={className}>
          <Icon name="talk" />
          {t("문의하기")}
        </a>
      </Close>
    </>
  );
}

const HelpLink = ({ icon, href, className, children }: { icon: IconName; href: string; className: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener" className={className}>
    <Icon name={icon} />
    <span className="flex-1">{children}</span>
    <Icon name="external" size={14} className="text-text-dim" />
  </a>
);
