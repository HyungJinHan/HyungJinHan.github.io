"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { t } from "@/lib/i18n";

/** 늘 보이는 짧은 문구 */
export const savedText = (hasFailed: boolean, isChanged: boolean) =>
  hasFailed ? t("저장하지 못했습니다. 브라우저의 저장 공간을 확인하세요") : isChanged ? t("이 브라우저에 임시 저장됨") : t("바뀐 내용 없음");

type SavedNoticeProps = { hasFailed: boolean; isChanged: boolean; /** 글이 아니라 정보나 설정 */ isSetting?: boolean };

/** 저장을 누르면 잠깐 보인다. 블로그에 올라간 것으로 잘못 알지 않게 한다 */
export function SavedNotice({ hasFailed, isChanged, isSetting }: SavedNoticeProps) {
  const { t } = useTranslation();
  const [isShown, setIsShown] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setIsShown(false), 2500);
    return () => clearTimeout(timer);
  }, []);
  if (!isShown) return null;
  const [title, detail] = hasFailed
    ? [t("저장하지 못했습니다"), t("브라우저의 저장 공간을 확인하세요.")]
    : isChanged
      ? [t("이 브라우저에 저장했습니다"), isSetting ? t("블로그에는 적용해야 나옵니다.") : t("블로그에는 업로드해야 나옵니다.")]
      : [t("바뀐 내용이 없습니다"), ""];
  return (
    <div
      role="status"
      className="fixed right-4 bottom-10 z-40 flex w-80 max-w-[calc(100vw-32px)] animate-fade-in gap-2.5 rounded-md border border-field-line bg-widget px-4 py-3.5 text-sm shadow-[0_4px_16px_rgb(0_0_0/.3)] max-lg:bottom-28"
    >
      <Icon name={hasFailed ? "info" : "check"} size={16} className={hasFailed ? "mt-0.5 text-hash" : "mt-0.5 text-syntax-string"} />
      <div>
        <p className="text-text-strong">{title}</p>
        {detail && <p className="text-[13px] text-text-dim">{detail}</p>}
      </div>
    </div>
  );
}
