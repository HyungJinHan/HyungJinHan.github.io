"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { template } from "@/config/template";
import { UPDATE_PATH } from "@/lib/admin/route";
import type { Notice } from "@/lib/template/notice";
import { cn } from "@/lib/utils";

const ACTION = "flex h-11 items-center rounded-[3px] px-3.5 text-[15px] transition hover:brightness-110 lg:h-7 lg:px-3 lg:text-[13px]";

type NewsToastProps = { notice: Notice; onDetail: () => void; onClose: () => void };

/** 수정 버전은 VS Code 처럼 구석에서 짧게 알린다 */
export const NewsToast = ({ notice: { kind, to }, onDetail, onClose }: NewsToastProps) => {
  const { t } = useTranslation();
  return (
    <Frame onClose={onClose} message={kind === "updated" ? t("{{version}} 버전으로 업데이트했습니다.", { version: to.version }) : t("{{version}} 버전이 릴리스되었습니다.", { version: to.version })}>
      {kind === "available" && (
        <a href={UPDATE_PATH} onClick={onClose} className={cn(ACTION, "bg-selected text-text-strong")}>
          {t("업데이트")}
        </a>
      )}
      <button type="button" onClick={onDetail} className={cn(ACTION, "bg-primary text-white")}>
        {t("자세히")}
      </button>
    </Frame>
  );
};

type FrameProps = { message: string; onClose: () => void; children: ReactNode };

const Frame = ({ message, onClose, children }: FrameProps) => {
  const { t } = useTranslation();
  return (
    <div
      role="status"
      className="fixed inset-x-2.5 bottom-[calc(var(--spacing-nav)+10px)] z-30 animate-toast rounded border border-field-line bg-widget p-2.5 pl-3 break-keep shadow-[0_0_10px_rgb(0_0_0/.36)] sm:left-auto sm:w-[450px] lg:right-3 lg:bottom-[34px]"
    >
      <div className="flex items-start gap-[9px]">
        <Icon name="info" size={17} className="mt-[3px] shrink-0 text-link lg:mt-0.5" />
        <p className="min-w-0 flex-1 text-[15px] leading-relaxed text-text-strong lg:text-[13px]">
          {message}
        </p>
        <button
          type="button"
          aria-label={t("알림 닫기")}
          onClick={onClose}
          className="-m-3 rounded p-3.5 text-text-dim transition-colors hover:text-text-strong lg:m-0 lg:p-[3px] lg:hover:bg-hover"
        >
          <Icon name="close" size={15} />
        </button>
      </div>
      <div className="mt-3 flex items-center gap-2 lg:mt-2.5">
        <span className="min-w-0 flex-1 text-xs text-text-dim">{t("출처: {{name}}", { name: template.name })}</span>
        {children}
      </div>
    </div>
  );
};
