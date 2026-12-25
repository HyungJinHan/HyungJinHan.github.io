"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ShareCardPicture } from "@/components/share-card";
import { site } from "@/config/site";
import { useAboutDraft } from "@/hooks/use-drafts";
import { usePhotos } from "@/hooks/use-photos";
import { toPhotoSrc } from "@/lib/admin/preview";

const FONTS = { sans: "var(--font-sans)", mono: "var(--font-mono)" };
const { host } = new URL(site.url);

type SharePreviewProps = { title: string; description: string; iconUrl: string; /** 직접 올린 그림. 없으면 만들어서 보인다 */ shareUrl?: string };

/** 메신저와 구글, 브라우저에서 보이는 모습. 그쪽 화면의 색이라 블로그의 색을 쓰지 않는다 */
export function SharePreview({ title, description, iconUrl, shareUrl }: SharePreviewProps) {
  const { t } = useTranslation();
  const photos = usePhotos();
  // 정보를 고치던 중이면 그 내용으로 보인다
  const { name, job, tagline, avatar } = useAboutDraft()?.document ?? { ...site, name: site.author };
  return (
    <section aria-label={t("미리보기")} className="mt-5 flex flex-col gap-5 rounded-md border bg-shell px-3.5 pt-3.5 pb-4.5 lg:flex-row lg:gap-7 lg:px-5 lg:pt-4.5 lg:pb-5">
      <Example label={t("메신저에 주소를 보낼 때")} className="lg:w-[300px] lg:shrink-0">
        <div className="overflow-hidden rounded-[10px] bg-white text-[#191919]">
          <div aria-hidden="true" className="@container aspect-[1200/630] overflow-hidden">
            {shareUrl ? (
              <img src={shareUrl} alt="" className="size-full object-cover" />
            ) : (
              // 1200 으로 그린 그림을 자리의 폭에 맞춰 줄인다. tan(atan2()) 는 길이끼리 나누는 방법이다
              <div className="w-[1200px] origin-top-left scale-[tan(atan2(100cqw,1200px))]">
                <ShareCardPicture {...{ title, name, job, tagline, host }} avatar={avatar && (photos.get(avatar)?.url ?? toPhotoSrc(avatar))} fonts={FONTS} />
              </div>
            )}
          </div>
          <div className="px-3.5 pt-[11px] pb-3">
            <p className="truncate text-[15px] font-medium">{title}</p>
            <p className="mt-[3px] line-clamp-2 text-[13px] text-[#666]">{description}</p>
            <p className="mt-1.5 text-xs text-[#767676]">{host}</p>
          </div>
        </div>
      </Example>
      <div className="flex min-w-0 flex-1 flex-col gap-4.5">
        <Example label={t("구글 검색 결과")}>
          <div className="rounded-lg bg-white p-3.5">
            <div className="flex items-center gap-2.5 leading-snug">
              <img src={iconUrl} alt="" className="size-[26px] shrink-0 rounded-full object-cover" />
              <div className="min-w-0">
                <p className="truncate text-[13px] text-[#202124]">{title}</p>
                <p className="truncate text-xs text-[#4d5156]">{site.url}</p>
              </div>
            </div>
            <p className="mt-2 truncate text-lg text-[#1a0dab]">{title}</p>
            <p className="mt-0.5 line-clamp-2 text-[13px] text-[#4d5156]">{description}</p>
          </div>
        </Example>
        <Example label={t("브라우저 탭")}>
          <div className="flex h-[42px] items-end rounded-lg bg-[#dee1e6] px-2.5">
            <div className="flex h-[34px] w-[180px] items-center gap-[9px] rounded-t-lg bg-white px-3 text-[13px] text-[#202124]">
              <img src={iconUrl} alt="" className="size-4 shrink-0 rounded-[3px] object-cover" />
              <span className="truncate">{title}</span>
            </div>
          </div>
        </Example>
      </div>
    </section>
  );
}

const Example = ({ label, className, children }: { label: string; className?: string; children: ReactNode }) => (
  <div className={className}>
    <p className="mb-2 text-[13px] text-text-dim">{label}</p>
    {children}
  </div>
);
