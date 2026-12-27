"use client";

import { RadioGroup } from "radix-ui";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { smallButtonStyle } from "@/components/ui/button";
import { withBase } from "@/config/base-path";
import { site } from "@/config/site";
import { useBlogPicture } from "@/hooks/use-blog-picture";
import { usePhotos } from "@/hooks/use-photos";
import type { BlogForm } from "@/lib/admin/blog-form";
import { toPhotoSrc } from "@/lib/admin/preview";
import { t } from "@/lib/i18n";
import { FileButton } from "../about/file-button";
import { Found } from "./found";
import { Note } from "./note";
import { SharePreview } from "./share-preview";

type PictureFieldProps = { label: string; help: string; form: BlogForm; token: string; onExpire: () => void; onChange: (change: Partial<BlogForm>) => void };

const LABEL = "mb-1.5 text-[15px] lg:text-sm";

/** 고른 방법에 따라 설명이 다르다 */
export function shareHelp({ hasOwnShare, shareImage }: BlogForm) {
  if (!hasOwnShare) return t("블로그 제목과 «정보»의 이름, 직업, 한 줄 소개, 프로필 사진으로 만듭니다. 고치면 그림도 함께 바뀝니다.");
  return shareImage ? t("올린 그림의 가운데를 1200×630 크기로 자릅니다. 제목이나 이름을 바꿔도 이 그림은 그대로입니다.") : t("올릴 그림을 골라 주세요.");
}

export function ShareImageField({ label, help, form, token, onExpire, onChange }: PictureFieldProps) {
  const { t } = useTranslation();
  const id = useId();
  const share = useBlogPicture({ kind: "share", token, onExpire, onPicture: (shareImage) => onChange({ shareImage }) });
  return (
    <>
      <p id={id} className={LABEL}>
        <Found>{label}</Found>
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        <RadioGroup.Root
          aria-labelledby={id}
          aria-describedby={`${id}-share`}
          orientation="horizontal"
          value={form.hasOwnShare ? "own" : "auto"}
          onValueChange={(value) => onChange({ hasOwnShare: value === "own" })}
          className="flex rounded-md border border-field-line p-0.5 max-lg:w-full"
        >
          {[
            { value: "auto", label: t("자동으로 만들기") },
            { value: "own", label: t("직접 올리기") },
          ].map(({ value, label }) => (
            <RadioGroup.Item
              key={value}
              value={value}
              className="h-11 rounded px-4 text-[15px] transition-colors max-lg:flex-1 data-[state=checked]:bg-selected data-[state=checked]:text-text-strong lg:h-[34px] lg:text-sm"
            >
              {label}
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
        {form.hasOwnShare && (
          <FileButton label={t("공유 그림 고르기")} disabled={share.isPreparing} onFile={share.pick} className={smallButtonStyle()}>
            {share.isPreparing ? t("준비하는 중…") : form.shareImage ? t("다른 그림 고르기") : t("그림 고르기")}
          </FileButton>
        )}
      </div>
      <Note id={`${id}-share`} problem={share.problem}>
        <Found>{help}</Found>
      </Note>
    </>
  );
}

function usePictureUrls({ hasOwnShare, shareImage, icon }: BlogForm) {
  const photos = usePhotos();
  const toUrl = (path: string) => photos.get(path)?.url ?? toPhotoSrc(path);
  return {
    // 올린 아이콘으로 만든 블로그에는 처음 아이콘의 SVG 가 없다
    iconUrl: icon ? toUrl(icon) : withBase(`${site.favicons}/${site.hasOwnIcon ? "favicon-96x96.png" : "favicon.svg"}`),
    shareUrl: hasOwnShare && shareImage ? toUrl(shareImage) : undefined,
  };
}

export function IconField({ label, help, form, token, onExpire, onChange }: PictureFieldProps) {
  const { t } = useTranslation();
  const id = useId();
  const icon = useBlogPicture({ kind: "icon", token, onExpire, onPicture: (icon) => onChange({ icon }) });
  const { iconUrl } = usePictureUrls(form);
  return (
    <>
      <p className={LABEL}>
        <Found>{label}</Found>
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <img src={iconUrl} alt={t("지금 아이콘")} width={44} height={44} className="size-11 rounded-md object-cover lg:size-[34px]" />
        <FileButton label={t("아이콘 고르기")} disabled={icon.isPreparing} onFile={icon.pick} className={smallButtonStyle()}>
          {icon.isPreparing ? t("준비하는 중…") : form.icon ? t("다른 그림 고르기") : t("그림 고르기")}
        </FileButton>
        {form.icon && (
          <button type="button" onClick={() => onChange({ icon: "" })} className={smallButtonStyle()}>
            {t("처음 아이콘으로")}
          </button>
        )}
      </div>
      <Note id={`${id}-icon`} problem={icon.problem}>
        <Found>{help}</Found>
      </Note>
    </>
  );
}

/** 블로그 밖에서 보이는 모습. 고치는 대로 나온다 */
export function PicturesPreview({ form }: { form: BlogForm }) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <>
      <SharePreview title={form.title} description={form.description} {...usePictureUrls(form)} />
      <Note id={id}>{t("메신저와 구글은 예전 내용을 며칠 동안 보여 줄 수 있습니다. 대표 이미지가 있는 글은 그 이미지가 먼저 나옵니다.")}</Note>
    </>
  );
}
