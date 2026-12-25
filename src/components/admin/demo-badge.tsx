import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { isDemo } from "@/lib/admin/demo";

const NOTICE = "업로드해도 저장되지 않습니다";

export const DemoBadge = (): ReactNode => {
  const { t } = useTranslation();
  return isDemo && <span className="flex h-[18px] items-center rounded bg-syntax-number/20 px-[7px] text-xs text-syntax-number">{t("체험 중")}</span>;
};

/** 휴대폰의 제목 아래에 늘 보인다 */
export const DemoBar = (): ReactNode => {
  const { t } = useTranslation();
  return (
    isDemo && (
      <div className="flex h-8 items-center justify-center gap-2 border-t text-[13px] text-text-dim lg:hidden">
        <DemoBadge />
        {t(NOTICE)}
      </div>
    )
  );
};

/** 상태 줄에 누구로 보고 있는지 */
export const AccountStatus = ({ login }: { login: string }) => {
  const { t } = useTranslation();
  return isDemo ? <span className="text-syntax-number">{`${t("체험 중")} · ${t(NOTICE)}`}</span> : <span>{t("{{login}} 로그인됨", { login })}</span>;
};
