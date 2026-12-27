"use client";

import { useTranslation } from "react-i18next";
import { FIELD } from "@/components/ui/field";
import { cn } from "@/lib/utils";

type YoutubePaneProps = { address: string; id: string | null; onChange: (address: string) => void };

export const YoutubePane = ({ address, id, onChange }: YoutubePaneProps) => {
  const { t } = useTranslation();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4 lg:p-5">
      <label className="block text-[13px] text-text-dim">
        {t("영상 주소")}
        <input
          type="text"
          inputMode="url"
          placeholder="https://youtu.be/…"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          value={address}
          onChange={(event) => onChange(event.target.value)}
          className={cn(FIELD, "mt-[5px] block")}
        />
      </label>
      {address.trim() && !id && (
        <p role="alert" className="mt-2 text-[13px] text-hash">
          {t("유튜브 영상 주소를 찾을 수 없습니다. 영상 페이지의 주소를 그대로 붙여넣어 주세요.")}
        </p>
      )}
      <div className="mx-auto mt-4 lg:w-[440px]">
        {id ? (
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-[#0f0f0f]">
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="absolute size-full object-cover" />
            <span className="relative flex h-11 w-[62px] items-center justify-center rounded-xl bg-[#e02f2f]">
              <svg width={20} height={20} viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
                <path d="M7 4l13 8-13 8z" />
              </svg>
            </span>
          </div>
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-field-line text-sm text-text-dim">
            {t("주소를 넣으면 영상이 여기에 보입니다")}
          </div>
        )}
      </div>
    </div>
  );
};
