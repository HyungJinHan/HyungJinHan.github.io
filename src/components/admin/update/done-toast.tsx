"use client";

import { useEffect, useEffectEvent } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Toast } from "@/components/state/toast";
import { Button } from "@/components/ui/button";
import type { Finished } from "@/hooks/use-template-update";
import { changesPath, readRoute } from "@/lib/admin/route";
import { particleOf } from "@/lib/template/versions";
import { REVERT_DAYS } from "@/lib/update/revert";
import { Confetti, CONFETTI_TIME } from "./confetti";

/** 끝난 업데이트 화면을 다시 열지 않고, 쓰고 있는 버전과 되돌리기가 있는 화면으로 연다 */
function refresh() {
  if (readRoute(location.hash).screen === "update") history.replaceState(null, "", changesPath());
  location.reload();
}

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
    <Toast
      icon={<Icon name="check" size={18} className="text-code" />}
      title={isUpdate ? t("{{version}}{{particle}} 업데이트했습니다", version) : t("{{version}}{{particle}} 되돌렸습니다", version)}
      description={
        isUpdate ? (
          <>
            {t("새로고침하면 새 버전으로 열립니다.")}{" "}
            <Trans i18nKey="{{count}}일 안에 <b>«변경 사항»의 «템플릿»</b>에서 이전 버전으로 되돌릴 수 있습니다." values={{ count: REVERT_DAYS }} components={{ b: <b className="text-text-strong" /> }} />
          </>
        ) : (
          t("새로고침하면 이전 버전으로 열립니다.")
        )
      }
      actions={
        <>
          <Button variant="outline" onClick={onClose}>
            {t("나중에")}
          </Button>
          <Button onClick={refresh}>{t("새로고침")}</Button>
        </>
      }
    >
      {isUpdate && isNew && <Confetti />}
    </Toast>
  );
}
