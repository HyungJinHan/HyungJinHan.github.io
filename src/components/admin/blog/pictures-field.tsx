"use client";

import { RadioGroup } from "radix-ui";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { buttonStyle } from "@/components/ui/button";
import { withBase } from "@/config/base-path";
import { site } from "@/config/site";
import { useBlogPicture } from "@/hooks/use-blog-picture";
import { usePhotos } from "@/hooks/use-photos";
import type { BlogForm } from "@/lib/admin/blog-form";
import { toPhotoSrc } from "@/lib/admin/preview";
import { cn } from "@/lib/utils";
import { FileButton } from "../about/file-button";
import { Note } from "./note";
import { SharePreview } from "./share-preview";

type PicturesFieldProps = { form: BlogForm; token: string; onExpire: () => void; onChange: (change: Partial<BlogForm>) => void };

const BUTTON = cn(buttonStyle("outline"), "h-11 px-3.5 text-[15px] font-normal text-text-strong");
const LABEL = "mb-1.5 text-[15px] lg:text-sm";

/** 블로그 밖에서 블로그를 나타내는 그림. 고치는 대로 아래 미리보기에 나온다 */
export function PicturesField({ form, token, onExpire, onChange }: PicturesFieldProps) {
  const { t } = useTranslation();
  const id = useId();
  const photos = usePhotos();
  const share = useBlogPicture({ kind: "share", token, onExpire, onPicture: (shareImage) => onChange({ shareImage }) });
  const icon = useBlogPicture({ kind: "icon", token, onExpire, onPicture: (icon) => onChange({ icon }) });
  const toUrl = (path: string) => photos.get(path)?.url ?? toPhotoSrc(path);
  // 올린 아이콘으로 만든 블로그에는 처음 아이콘의 SVG 가 없다
  const iconUrl = form.icon ? toUrl(form.icon) : withBase(`${site.favicons}/${site.hasOwnIcon ? "favicon-96x96.png" : "favicon.svg"}`);
  return (
    <>
      <p id={id} className={LABEL}>
        {t("공유 그림")}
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
          <FileButton label={t("공유 그림 고르기")} disabled={share.isPreparing} onFile={share.pick} className={BUTTON}>
            {share.isPreparing ? t("준비하는 중…") : form.shareImage ? t("다른 그림 고르기") : t("그림 고르기")}
          </FileButton>
        )}
      </div>
      <Note id={`${id}-share`} problem={share.problem}>
        {form.hasOwnShare
          ? form.shareImage
            ? t("올린 그림의 가운데를 1200×630 크기로 자릅니다. 제목이나 이름을 바꿔도 이 그림은 그대로입니다.")
            : t("올릴 그림을 골라 주세요.")
          : t("블로그 제목과 «정보»의 이름, 직업, 한 줄 소개, 프로필 사진으로 만듭니다. 고치면 그림도 함께 바뀝니다.")}
      </Note>

      <p className={cn(LABEL, "mt-4.5")}>{t("아이콘 (파비콘)")}</p>
      <div className="flex flex-wrap items-center gap-3">
        <img src={iconUrl} alt={t("지금 아이콘")} width={44} height={44} className="size-11 rounded-md object-cover lg:size-[34px]" />
        <FileButton label={t("아이콘 고르기")} disabled={icon.isPreparing} onFile={icon.pick} className={BUTTON}>
          {icon.isPreparing ? t("준비하는 중…") : form.icon ? t("다른 그림 고르기") : t("그림 고르기")}
        </FileButton>
        {form.icon && (
          <button type="button" onClick={() => onChange({ icon: "" })} className={BUTTON}>
            {t("처음 아이콘으로")}
          </button>
        )}
      </div>
      <Note id={`${id}-icon`} problem={icon.problem}>
        {t("정사각형 그림 하나면 됩니다. 브라우저 탭, 검색 결과, 휴대폰 홈 화면에 맞는 크기로 모두 만듭니다.")}
      </Note>

      <SharePreview title={form.title} description={form.description} iconUrl={iconUrl} shareUrl={form.hasOwnShare && form.shareImage ? toUrl(form.shareImage) : undefined} />
      <Note id={`${id}-later`}>{t("메신저와 구글은 예전 내용을 며칠 동안 보여 줄 수 있습니다. 대표 이미지가 있는 글은 그 이미지가 먼저 나옵니다.")}</Note>
    </>
  );
}
