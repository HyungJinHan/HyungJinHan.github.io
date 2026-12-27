"use client";

import { Dialog, Popover } from "radix-ui";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { MENU_ITEM } from "@/components/editor/nav-style";
import { SettingsMenu } from "@/components/editor/settings-menu";
import { Icon, type IconName } from "@/components/icons";
import { CommandLine } from "@/components/terminal/command-line";
import { BottomPanel } from "@/components/ui/bottom-panel";
import { CountBadge } from "@/components/ui/count-badge";
import { templateLinks } from "@/config/template";
import { CONTACT_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { useTemplateNews } from "./template-news";

/** PC 의 톱니. 설정 아래에 템플릿의 소식과 도움말을 둔다 */
export function AdminSettings({ className }: { className: string }) {
  const { t } = useTranslation();
  const { installed, newer, openNewer } = useTemplateNews();
  return (
    <SettingsMenu className={className} hasNews={newer !== null} version={installed}>
      <HelpItems Close={Popover.Close} className={MENU_ITEM} />
      {newer && (
        <div className="mx-2.5 mt-1.5 flex min-h-10 items-center justify-between border-t pt-1.5 text-[13px]">
          {t("새 버전이 나왔습니다")}
          <Popover.Close onClick={openNewer} className="min-h-[26px] text-syntax-number hover:underline">
            {t("{{version}} 보기", { version: newer.version })}
          </Popover.Close>
        </div>
      )}
    </SettingsMenu>
  );
}

const ROW = "flex h-11 w-full items-center gap-3 px-4 text-left text-[15px] active:bg-selected";
const ROW_HEIGHT = 44;
/** 윗줄과 명령 줄, 위아래 여백 */
const AROUND_ROWS = 117;

/** 휴대폰의 위 메뉴. 아래의 설정 창에는 고르는 것만 두어 따로 둔다 */
export function HelpSheet({ className }: { className: string }) {
  const { t } = useTranslation();
  const { installed, newer, openNewer } = useTemplateNews();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={newer ? t("도움말, 새 버전 있음") : t("도움말")}
        onClick={() => setIsOpen(true)}
        className={cn(className, "relative")}
      >
        <Icon name="help" size={22} />
        {newer && <CountBadge count={1} />}
      </button>
      <BottomPanel
        open={isOpen}
        onOpenChange={setIsOpen}
        title={t("도움말")}
        height={AROUND_ROWS + ROW_HEIGHT * (newer ? 4 : 3)}
        closeBelow={150}
        resize="fixed"
        tabs={[
          {
            label: t("도움말"),
            content: (
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2">
                <div className="relative px-4 pb-1">
                  <CommandLine command="help" />
                  <span className="absolute right-4 bottom-1 font-mono text-[13px] leading-6 text-text-dim">v{installed}</span>
                </div>
                {newer && (
                  <Dialog.Close onClick={openNewer} className={cn(ROW, "bg-selected text-text-strong")}>
                    <Icon name="upload" className="rotate-180 text-syntax-number" />
                    <span className="flex-1">{t("새 버전이 나왔습니다")}</span>
                    <span className="font-mono text-syntax-number">v{newer.version}</span>
                  </Dialog.Close>
                )}
                <HelpItems Close={Dialog.Close} className={ROW} />
              </div>
            ),
          },
        ]}
      />
    </>
  );
}

function HelpItems({ Close, className }: { Close: typeof Popover.Close | typeof Dialog.Close; className: string }) {
  const { t } = useTranslation();
  const { openNews } = useTemplateNews();
  return (
    <>
      <Close onClick={openNews} className={className}>
        <Icon name="news" />
        {t("새 소식")}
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
