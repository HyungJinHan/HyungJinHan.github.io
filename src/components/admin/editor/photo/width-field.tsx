"use client";

import { useTranslation } from "react-i18next";
import { MIN_WIDTH } from "@/lib/admin/photos/image-text";
import { FIELD } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/** 막대로 5%씩, 숫자로 1%씩 정한다 */
export const WidthField = ({ width, onChange }: { width: number | null; onChange: (width: number | null) => void }) => {
  const { t } = useTranslation();
  return (
    <div className="text-[13px] text-text-dim">
      {t("너비")}
      <div className="mt-[5px] flex items-center gap-2.5 lg:gap-3">
        <button
          type="button"
          aria-pressed={width === null}
          onClick={() => onChange(null)}
          className="h-11 shrink-0 rounded border border-field-line px-3 text-[15px] text-text transition-colors hover:bg-hover aria-pressed:bg-selected aria-pressed:text-text-strong lg:h-8 lg:text-[13px]"
        >
          {t("원래 크기")}
        </button>
        <input
          type="range"
          aria-label={t("너비 조절")}
          aria-valuetext={width === null ? t("원래 크기") : `${width}%`}
          min={MIN_WIDTH}
          max={100}
          step={5}
          value={width ?? 100}
          onChange={(event) => onChange(event.target.valueAsNumber)}
          className="h-11 min-w-0 flex-1 cursor-pointer accent-accent lg:h-8"
        />
        <span className="flex shrink-0 items-center gap-1.5 text-base lg:text-sm">
          <input
            type="text"
            inputMode="numeric"
            aria-label={t("너비 숫자")}
            placeholder={t("자동")}
            value={width ?? ""}
            onChange={(event) => onChange(Math.min(100, parseInt(event.target.value.replace(/\D/g, "")) || 0) || null)}
            // 두 자리를 다 쓰기 전에는 고치지 않는다
            onBlur={() => width !== null && width < MIN_WIDTH && onChange(MIN_WIDTH)}
            className={cn(FIELD, "w-[58px] px-2 text-right lg:w-[54px]")}
          />
          %
        </span>
      </div>
    </div>
  );
};
