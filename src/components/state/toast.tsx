"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";

type ToastProps = { icon: ReactNode; title: string; description?: ReactNode; actions: ReactNode; /** 제목 옆에 닫기를 둔다 */ onClose?: () => void; children?: ReactNode };

/** 화면 구석. 휴대폰에서는 아래 메뉴 바로 위 */
export const CORNER =
  "fixed inset-x-3 bottom-[calc(var(--spacing-nav)+12px)] z-30 animate-toast rounded-lg border border-field-line bg-widget shadow-[0_6px_20px_rgb(0_0_0/.3)] sm:left-auto lg:right-3.5 lg:bottom-[calc(var(--spacing-dock)+14px)]";

/** 화면 구석의 알림. 터미널을 크게 열어 두어도 화면 밖으로 밀려나지 않는다 */
export const Toast = ({ icon, title, description, actions, onClose, children }: ToastProps) => (
  <div role="status" data-toast="" className={cn(CORNER, "flex gap-3 px-4 py-3.5 break-keep sm:w-[420px] lg:bottom-[min(calc(var(--spacing-dock)+14px),100dvh-240px)]")}>
    {children}
    <span className="mt-0.5 shrink-0">{icon}</span>
    <div className="min-w-0 flex-1">
      <div className="flex items-start">
        <p className="flex-1 text-[15px] font-medium text-text-strong lg:text-sm">{title}</p>
        {onClose && <CloseButton onClose={onClose} />}
      </div>
      {description && <p className="mt-[3px] text-sm leading-[1.55] text-text-dim lg:text-[13px]">{description}</p>}
      <div className="mt-3 flex justify-end gap-2">{actions}</div>
    </div>
  </div>
);

function CloseButton({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      aria-label={t("알림 닫기")}
      onClick={onClose}
      className="-my-3 -mr-3.5 flex size-11 shrink-0 items-center justify-center text-text-dim transition-colors hover:text-text-strong lg:-mr-2 lg:-mt-1.5 lg:-mb-1.5 lg:size-8"
    >
      <Icon name="close" size={15} />
    </button>
  );
}
