"use client";

import { useTranslation } from "react-i18next";
import { useCopied } from "@/hooks/use-copied";
import type { MemoField } from "@/lib/connect-memo";
import { cn } from "@/lib/utils";
import { LABEL } from "./labels";

type MemoRowProps = { field: MemoField; value?: string; /** 글에서 값을 넣는 단계 */ step?: string };

/** 모아 둔 값 하나와 복사 버튼 */
export function MemoRow({ field, value, step }: MemoRowProps) {
  const { t } = useTranslation();
  const { copied, copy } = useCopied();
  return (
    <div className="mt-2 text-sm text-text-dim lg:text-xs">
      {t(LABEL[field])}
      <div className="mt-[3px] flex h-11 items-center rounded border border-field-line bg-field pr-1 pl-2.5 lg:h-[30px] lg:pr-[3px] lg:pl-2">
        <span title={value} className={cn("min-w-0 flex-1 truncate font-mono text-[15px] lg:text-xs", value && "text-text-strong")}>
          {value || (step ? t("아직 없음 ({{step}}단계)", { step }) : t("아직 없음"))}
        </span>
        {value && (
          <button
            type="button"
            aria-label={t("{{name}} 복사", { name: t(LABEL[field]) })}
            onClick={() => copy(value)}
            className="relative h-8 shrink-0 rounded-[3px] bg-primary px-3 text-sm font-bold text-white after:absolute after:-inset-1.5 lg:h-[22px] lg:px-2 lg:text-xs lg:after:hidden"
          >
            {copied ? t("복사됨") : t("복사")}
          </button>
        )}
      </div>
    </div>
  );
}
