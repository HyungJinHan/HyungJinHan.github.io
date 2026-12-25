"use client";

import { Dialog, Popover } from "radix-ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { MENU_ITEM } from "@/components/editor/nav-style";
import { SettingsMenu, TemplateTitle } from "@/components/editor/settings-menu";
import { Icon, type IconName } from "@/components/icons";
import { CountBadge } from "@/components/ui/count-badge";
import { templateLinks } from "@/config/template";
import { CONTACT_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { BOTTOM_SHEET, OVERLAY } from "./sheet-style";
import { useTemplateNews } from "./template-news";

/** PC 의 톱니. 설정 아래에 템플릿의 소식과 도움말을 둔다 */
export function AdminSettings({ className }: { className: string }) {
  const { installed, newer } = useTemplateNews();
  return (
    <SettingsMenu className={className} hasNews={newer !== null} version={installed}>
      <HelpItems Close={Popover.Close} />
    </SettingsMenu>
  );
}

/** 휴대폰의 위 메뉴. 아래의 설정 창에는 고르는 것만 두어 따로 둔다 */
export function HelpSheet({ className }: { className: string }) {
  const { t } = useTranslation();
  const { installed, newer } = useTemplateNews();
  return (
    <Dialog.Root>
      <Dialog.Trigger aria-label={newer ? t("도움말, 새 버전 있음") : t("도움말")} className={cn(className, "relative")}>
        <Icon name="help" size={22} />
        {newer && <CountBadge count={1} />}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={OVERLAY}>
          <Dialog.Content aria-describedby={undefined} className={cn(BOTTOM_SHEET, "px-2 pt-3 pb-[max(22px,env(safe-area-inset-bottom))]")}>
            <Dialog.Title className="sr-only">{t("도움말")}</Dialog.Title>
            <TemplateTitle version={installed} />
            <HelpItems Close={Dialog.Close} />
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function HelpItems({ Close }: { Close: typeof Popover.Close | typeof Dialog.Close }) {
  const { t } = useTranslation();
  const { newer, openNews, openNewer } = useTemplateNews();
  return (
    <>
      <Close onClick={openNews} className={MENU_ITEM}>
        <Icon name="news" />{t("새 소식")}
      </Close>
      <HelpLink icon="info" href={templateLinks.home}>
        {t("사용 안내")}
      </HelpLink>
      <Close asChild>
        <a href={CONTACT_PATH} className={MENU_ITEM}>
          <Icon name="talk" />{t("문의하기")}
        </a>
      </Close>
      {newer && (
        <div className="mx-2.5 mt-1.5 flex min-h-[56px] items-center justify-between border-t pt-1.5 text-base lg:min-h-10 lg:text-[13px]">
          {t("새 버전이 나왔습니다")}
          <Close onClick={openNewer} className="min-h-11 text-syntax-number hover:underline lg:min-h-[26px]">
            {t("{{version}} 보기", { version: newer.version })}
          </Close>
        </div>
      )}
    </>
  );
}

const HelpLink = ({ icon, href, children }: { icon: IconName; href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener" className={MENU_ITEM}>
    <Icon name={icon} />
    <span className="flex-1">{children}</span>
    <Icon name="external" size={14} className="text-text-dim" />
  </a>
);
