"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { ImageStyle } from "@/lib/admin/photos/image-text";
import { FIELD } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { WidthField } from "./width-field";

type StyleFieldsProps = { style: ImageStyle; isCover: boolean; onChange: (change: Partial<ImageStyle>) => void };

/** 이보다 넓으면 왼쪽 · 오른쪽이 달라 보이지 않는다 */
const WIDEST_SIDE = 80;

/** 사진 한 장의 설명과 모양 */
export function StyleFields({ style, isCover, onChange }: StyleFieldsProps) {
  const { t } = useTranslation();
  const setPlace = (place: ImageStyle["place"]) =>
    onChange(place !== "center" && (style.width ?? 100) > WIDEST_SIDE ? { place, width: 50 } : { place });
  const isAside = style.place !== "center";
  return (
    <>
      <TextField label={t("설명")} placeholder={t("무엇이 보이는 사진인지. 예: 트리의 순회 순서")} value={style.alt} onChange={(alt) => onChange({ alt })} />
      {!isCover && (
        <>
          <WidthField width={style.width} onChange={(width) => onChange(width === null ? { width, place: "center" } : { width })} />
          <div className="flex gap-3 max-lg:flex-col">
            <Choice
              label={t("자리")}
              value={style.place}
              options={[
                { value: "center", label: t("가운데") },
                { value: "left", label: t("왼쪽") },
                { value: "right", label: t("오른쪽") },
              ]}
              onChange={setPlace}
            />
            <Choice
              label={t("그림자")}
              value={style.shadow}
              options={[
                { value: false, label: t("없음") },
                { value: true, label: t("넣기") },
              ]}
              onChange={(shadow) => onChange({ shadow })}
            />
          </div>
          {isAside && (
            <Choice
              label={t("이어지는 글")}
              value={style.wraps}
              options={[
                { value: false, label: t("사진 아래로") },
                { value: true, label: t("사진 옆으로") },
              ]}
              onChange={(wraps) => onChange({ wraps })}
            />
          )}
          {isAside && style.wraps ? (
            <p className="text-xs leading-normal text-text-dim">{t("글이 사진 옆으로 흐릅니다. 사진 아래 글은 함께 넣을 수 없습니다.")}</p>
          ) : (
            <TextField label={t("사진 아래 글 (선택)")} placeholder={t("사진 밑에 작게 보일 글")} value={style.caption} onChange={(caption) => onChange({ caption })} />
          )}
        </>
      )}
    </>
  );
}

type TextFieldProps = { label: string; placeholder: string; value: string; onChange: (value: string) => void };

const TextField = ({ label, placeholder, value, onChange }: TextFieldProps) => (
  <label className="block text-[13px] text-text-dim">
    {label}
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cn(FIELD, "mt-[5px] block")}
    />
  </label>
);

type ChoiceProps<T> = { label: string; value: T; options: { value: T; label: ReactNode }[]; onChange: (value: T) => void };

const Choice = <T,>({ label, value, options, onChange }: ChoiceProps<T>) => (
  <div className="flex-1 text-[13px] text-text-dim">
    {label}
    <div role="group" aria-label={label} className="mt-[5px] flex h-11 divide-x divide-field-line overflow-hidden rounded border border-field-line lg:h-[34px]">
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="flex-1 text-[15px] whitespace-nowrap transition-colors outline-none -outline-offset-2 hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent aria-pressed:bg-selected aria-pressed:text-text-strong lg:text-[13px]"
        >
          {option.label}
        </button>
      ))}
    </div>
  </div>
);
