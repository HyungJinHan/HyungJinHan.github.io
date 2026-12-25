"use client";

import { useEffect, useEffectEvent } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import type { Finished } from "@/hooks/use-template-update";
import { particleOf } from "@/lib/template/versions";
import { REVERT_DAYS } from "@/lib/update/revert";
import { Confetti, CONFETTI_TIME } from "./confetti";

type DoneToastProps = { finished: Finished; onCelebrated: () => void; onClose: () => void };

/** 업데이트나 되돌리기가 끝났다. 열려 있는 화면은 아직 그 앞 버전이라 새로고침하게 한다 */
export function DoneToast({ finished: { kind, to, isNew }, onCelebrated, onClose }: DoneToastProps) {
  const { t } = useTranslation();
  const version = { version: to, particle: particleOf(to, "로") };
  const isUpdate = kind === "update";
  const quiet = useEffectEvent(onCelebrated);
  useEffect(() => {
    if (!isNew) return;
    const timer = setTimeout(quiet, CONFETTI_TIME);
    return () => clearTimeout(timer);
  }, [isNew]);
  return (
    <div
      role="status"
      data-toast=""
      className="fixed inset-x-3 top-[calc(env(safe-area-inset-top)+60px)] z-30 mx-auto animate-toast rounded-[10px] border border-field-line bg-widget p-4 break-keep shadow-[0_8px_28px_rgb(0_0_0/.36)] sm:w-[460px] lg:top-[52px] lg:px-[18px]"
    >
      {isUpdate && isNew && <Confetti />}
      <p className="flex items-center gap-2 text-[17px] font-bold text-text-strong lg:text-base">
        <Icon name="check" size={18} className="shrink-0 text-code" />
        {isUpdate ? t("{{version}}{{particle}} 업데이트했습니다", version) : t("{{version}}{{particle}} 되돌렸습니다", version)}
      </p>
      <p className="mt-1.5 text-[15px] leading-relaxed lg:text-[13.5px] lg:leading-relaxed">
        {isUpdate ? t("새로고침하면 새 버전으로 열립니다.") : t("새로고침하면 이전 버전으로 열립니다.")}
        {isUpdate && (
          <>
            <br />
            <Trans i18nKey="{{count}}일 안에 <b>«변경 사항»의 «템플릿»</b>에서 이전 버전으로 되돌릴 수 있습니다." values={{ count: REVERT_DAYS }} components={{ b: <b className="text-text-strong" /> }} />
          </>
        )}
      </p>
      <div className="mt-3.5 flex gap-2 *:flex-1 lg:justify-end lg:*:flex-none">
        <Button variant="outline" onClick={onClose}>
          {t("나중에")}
        </Button>
        <Button onClick={() => location.reload()}>{t("새로고침")}</Button>
      </div>
    </div>
  );
}
