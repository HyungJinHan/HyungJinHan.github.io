"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { smallButtonStyle } from "@/components/ui/button";
import { OnWhite } from "@/components/ui/on-white";
import { usePhotos } from "@/hooks/use-photos";
import type { PostDocument } from "@/lib/admin/document";
import { toPhotoSrc } from "@/lib/admin/preview";
import { cn } from "@/lib/utils";
import { FileDrop } from "./file-drop";

type CoverFieldProps = { image: PostDocument["image"]; onPick: (files?: File[]) => void; onRemove: () => void };

export function CoverField({ image, onPick, onRemove }: CoverFieldProps) {
  const { t } = useTranslation();
  const photos = usePhotos();
  return (
    <div data-part="cover" className="mb-4 text-[13px] text-text-dim">
      {t("대표 이미지")}
      <FileDrop onFiles={(files) => onPick(files.slice(0, 1))} className="mt-[5px]">
        {(isOver) =>
          image ? (
            <>
              <OnWhite className={cn("block w-fit max-w-full rounded-md", isOver > 0 && "ring-2 ring-accent")}>
                <img src={photos.get(image.path)?.url ?? toPhotoSrc(image.path)} alt={image.alt} className="max-h-[130px] max-w-full" />
              </OnWhite>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => onPick()} className={smallButtonStyle()}>
                  {t("바꾸기")}
                </button>
                <button type="button" onClick={onRemove} className={smallButtonStyle()}>
                  {t("빼기")}
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onPick()}
              className={cn(
                "flex h-[110px] w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-field-line text-sm transition-colors hover:bg-hover",
                isOver > 0 && "border-accent bg-accent/12",
              )}
            >
              <Icon name="image" size={22} />
              <span className="lg:hidden">{t("눌러서 사진 고르기")}</span>
              <span className="hidden lg:inline">{t("눌러서 고르거나 끌어다 놓기")}</span>
            </button>
          )
        }
      </FileDrop>
    </div>
  );
}
