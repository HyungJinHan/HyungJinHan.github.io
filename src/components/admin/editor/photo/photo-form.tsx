"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import type { PhotoProblem } from "@/hooks/use-picked-photos";
import type { ImageStyle } from "@/lib/admin/photos/image-text";
import { cn } from "@/lib/utils";
import { FIELD } from "../field";
import type { PickedPhoto } from "./types";
import { WidthField } from "./width-field";

type PhotoFormProps = {
  photos: PickedPhoto[];
  problems: PhotoProblem[];
  isPreparing: boolean;
  isCover: boolean;
  canRemove: boolean;
  onChange: (path: string, change: Partial<ImageStyle>) => void;
  onRemove: (path: string) => void;
  onDismiss: (id: string) => void;
};

/** 고른 사진마다 설명과 모양을 정한다 */
export const PhotoForm = ({ photos, problems, isPreparing, isCover, canRemove, onChange, onRemove, onDismiss }: PhotoFormProps) => (
  <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-4 lg:px-5">
    {problems.map(({ id, name, message }) => (
      <div key={id} role="alert" className="mt-4 flex items-center gap-2.5 rounded-md border border-hash/50 py-1 pl-3 text-[13px] leading-normal lg:p-1.5 lg:pl-3.5">
        <div className="min-w-0 flex-1">
          <div className="truncate text-text-strong">{name}</div>
          <div className="text-hash">{message}</div>
        </div>
        <CloseButton label="알림 닫기" onClick={() => onDismiss(id)} />
      </div>
    ))}
    {photos.map((photo) => (
      <article key={photo.path} aria-label={photo.name} className="border-b py-4 last:border-b-0 lg:flex lg:gap-4">
        <div className="flex gap-3 max-lg:mb-3">
          <Thumbnail src={photo.src} className="h-[76px] w-28 lg:h-[126px] lg:w-[168px]" />
          <div className="min-w-0 flex-1 lg:hidden">
            <Heading photo={photo} onRemove={canRemove ? onRemove : undefined} />
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3 lg:gap-2.5">
          <div className="hidden lg:block">
            <Heading photo={photo} onRemove={canRemove ? onRemove : undefined} />
          </div>
          <StyleFields style={photo.style} isCover={isCover} onChange={(change) => onChange(photo.path, change)} />
        </div>
      </article>
    ))}
    {isPreparing && (
      <p role="status" className="py-8 text-center text-sm text-text-dim">
        사진을 준비하는 중
      </p>
    )}
    {!photos.length && !isPreparing && <p className="py-12 text-center text-sm text-text-dim">고른 사진이 없습니다.</p>}
  </div>
);

const Thumbnail = ({ src, className }: { src: string; className: string }) => (
  <img src={src} alt="" className={cn("shrink-0 rounded-md border bg-white object-contain p-1.5", className)} />
);

const Heading = ({ photo, onRemove }: { photo: PickedPhoto; onRemove?: (path: string) => void }) => (
  <div className="flex items-start gap-1">
    <div className="min-w-0 flex-1">
      <div className="truncate text-text-strong lg:text-sm">{photo.name}</div>
      <div className="mt-0.5 text-xs leading-normal text-text-dim">{photo.detail}</div>
    </div>
    {onRemove && <CloseButton label={`${photo.name} 빼기`} onClick={() => onRemove(photo.path)} className="-mt-2.5 -mr-3 lg:-mt-1 lg:-mr-1.5" />}
  </div>
);

const CloseButton = ({ label, onClick, className }: { label: string; onClick: () => void; className?: string }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className={cn("flex size-11 shrink-0 items-center justify-center text-text-dim transition-colors hover:text-text-strong lg:size-7", className)}
  >
    <Icon name="close" size={13} />
  </button>
);

type StyleFieldsProps = { style: ImageStyle; isCover: boolean; onChange: (change: Partial<ImageStyle>) => void };

/** 이보다 넓으면 옆에 글이 들어갈 자리가 없다 */
const WIDEST_SIDE = 80;

function StyleFields({ style, isCover, onChange }: StyleFieldsProps) {
  const setPlace = (place: ImageStyle["place"]) =>
    onChange(place !== "center" && (style.width ?? 100) > WIDEST_SIDE ? { place, width: 50 } : { place });
  return (
    <>
      <TextField label="설명" placeholder="무엇이 보이는 사진인지. 예: 트리의 순회 순서" value={style.alt} onChange={(alt) => onChange({ alt })} />
      {!isCover && (
        <>
          <WidthField width={style.width} onChange={(width) => onChange(width === null ? { width, place: "center" } : { width })} />
          <div className="flex gap-3 max-lg:flex-col">
            <Choice
              label="자리"
              value={style.place}
              options={[
                { value: "center", label: "가운데" },
                { value: "left", label: "왼쪽" },
                { value: "right", label: "오른쪽" },
              ]}
              onChange={setPlace}
            />
            <Choice
              label="그림자"
              value={style.shadow}
              options={[
                { value: false, label: "없음" },
                { value: true, label: "넣기" },
              ]}
              onChange={(shadow) => onChange({ shadow })}
            />
          </div>
          {style.place === "center" ? (
            <TextField label="사진 아래 글 (선택)" placeholder="사진 밑에 작게 보일 글" value={style.caption} onChange={(caption) => onChange({ caption })} />
          ) : (
            <p className="text-xs leading-normal text-text-dim">글이 사진 옆으로 흐릅니다. 사진 아래 글은 가운데일 때만 넣습니다.</p>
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
      className={cn(FIELD, "mt-[5px] block h-11 lg:h-8")}
    />
  </label>
);

type ChoiceProps<T> = { label: string; value: T; options: { value: T; label: ReactNode }[]; onChange: (value: T) => void };

const Choice = <T,>({ label, value, options, onChange }: ChoiceProps<T>) => (
  <div className="flex-1 text-[13px] text-text-dim">
    {label}
    <div role="group" aria-label={label} className="mt-[5px] flex h-11 divide-x divide-field-line overflow-hidden rounded border border-field-line lg:h-8">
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
