"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import type { PhotoProblem } from "@/hooks/use-picked-photos";
import type { ImageStyle } from "@/lib/admin/photos/image-text";
import { cn } from "@/lib/utils";
import { StyleFields } from "./style-fields";
import type { PickedPhoto } from "./types";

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
export const PhotoForm = ({ photos, problems, isPreparing, isCover, canRemove, onChange, onRemove, onDismiss }: PhotoFormProps) => {
  const { t } = useTranslation();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 lg:px-5">
      {problems.map(({ id, name, message }) => (
        <div key={id} role="alert" className="mt-4 flex items-center gap-2.5 rounded-md border border-hash/50 py-1 pl-3 text-[13px] leading-normal lg:p-1.5 lg:pl-3.5">
          <div className="min-w-0 flex-1">
            <div className="truncate text-text-strong">{name}</div>
            <div className="text-hash">{message}</div>
          </div>
          <CloseButton label={t("알림 닫기")} onClick={() => onDismiss(id)} />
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
          {t("사진을 준비하는 중")}
        </p>
      )}
      {!photos.length && !isPreparing && <p className="py-12 text-center text-sm text-text-dim">{t("고른 사진이 없습니다.")}</p>}
    </div>
  );
};

const Thumbnail = ({ src, className }: { src: string; className: string }) => (
  <img src={src} alt="" className={cn("shrink-0 rounded-md border bg-white object-contain p-1.5", className)} />
);

const Heading = ({ photo, onRemove }: { photo: PickedPhoto; onRemove?: (path: string) => void }) => {
  const { t } = useTranslation();
  return (
    <div className="flex items-start gap-1">
      <div className="min-w-0 flex-1">
        <div className="truncate text-text-strong lg:text-sm">{photo.name}</div>
        <div className="mt-0.5 text-xs leading-normal text-text-dim">{photo.detail}</div>
      </div>
      {onRemove && <CloseButton label={t("{{name}} 빼기", { name: photo.name })} onClick={() => onRemove(photo.path)} className="-mt-2.5 -mr-3 lg:-mt-1 lg:-mr-1.5" />}
    </div>
  );
};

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
