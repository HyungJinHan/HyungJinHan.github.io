"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Toast } from "@/components/state/toast";
import { Button, buttonStyle } from "@/components/ui/button";
import { UPDATE_PATH } from "@/lib/admin/route";
import type { Notice } from "@/lib/template/notice";
import { particleOf } from "@/lib/template/versions";

type NewsToastProps = { notice: Notice; onDetail: () => void; onClose: () => void };

/** 수정 버전은 창을 띄우지 않고 구석에서 짧게 알린다 */
export function NewsToast({ notice: { kind, from, to: { version } }, onDetail, onClose }: NewsToastProps) {
  const { t } = useTranslation();
  const isNewer = kind === "available";
  return (
    <Toast
      icon={<Icon name="info" size={18} className="text-link" />}
      title={isNewer ? t("{{version}} 버전이 릴리스되었습니다", { version }) : t("{{version}}{{particle}} 업데이트했습니다", { version, particle: particleOf(version, "로") })}
      description={isNewer && t("쓰고 있는 버전은 {{version}}입니다.", { version: from })}
      actions={
        <>
          <Button variant={isNewer ? "outline" : "primary"} onClick={onDetail}>
            {t("자세히")}
          </Button>
          {isNewer && (
            <a href={UPDATE_PATH} onClick={onClose} className={buttonStyle()}>
              {t("업데이트")}
            </a>
          )}
        </>
      }
      onClose={onClose}
    />
  );
}
