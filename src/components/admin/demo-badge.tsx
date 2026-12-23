import type { ReactNode } from "react";
import { isDemo } from "@/lib/admin/demo";

const NOTICE = "발행해도 저장되지 않습니다";

export const DemoBadge = (): ReactNode =>
  isDemo && <span className="flex h-[18px] items-center rounded bg-syntax-number/20 px-[7px] text-xs text-syntax-number">체험 중</span>;

/** 휴대폰의 제목 아래에 늘 보인다 */
export const DemoBar = (): ReactNode =>
  isDemo && (
    <div className="flex h-8 items-center justify-center gap-2 border-t text-[13px] text-text-dim lg:hidden">
      <DemoBadge />
      {NOTICE}
    </div>
  );

/** 상태 줄에 누구로 보고 있는지 */
export const AccountStatus = ({ login }: { login: string }) =>
  isDemo ? <span className="text-syntax-number">체험 중 · {NOTICE}</span> : <span>{login} 로그인됨</span>;
