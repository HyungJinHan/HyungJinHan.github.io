"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { usePhotos } from "@/hooks/use-photos";
import { useProfilePhoto } from "@/hooks/use-profile-photo";
import type { AboutDocument } from "@/lib/admin/about";
import { hasCalendar, switchCalendar } from "@/lib/admin/calendar-text";
import { toPhotoSrc } from "@/lib/admin/preview";
import type { Profile } from "@/lib/profile";
import { cn } from "@/lib/utils";
import { SwitchRow } from "../editor/switch-row";
import { TextField } from "../editor/text-field";
import { FileButton } from "./file-button";
import { LinksField } from "./links-field";
import { PhotoFitDialog } from "./photo-fit-dialog";

type ProfilePaneProps = { document: AboutDocument; token: string; onChange: (change: Partial<Profile>) => void; onBody: (body: string) => void; onExpire: () => void };

export function ProfilePane({ document: { body, ...profile }, token, onChange, onBody, onExpire }: ProfilePaneProps) {
  const { t } = useTranslation();
  return (
    <div className="h-full overflow-x-hidden overflow-y-auto px-4 pt-[18px] pb-8 break-keep lg:px-7 lg:pt-5 lg:pb-10">
      <Note>{t("글쓴이 이름과 프로필 메뉴, 검색 결과에도 쓰여서 칸으로 나누어 적습니다.")}</Note>
      <AvatarField path={profile.avatar} token={token} onExpire={onExpire} onChange={(avatar) => onChange({ avatar })} />
      <Pair>
        <TextField label={t("이름")} value={profile.name} onValue={(name) => onChange({ name })} />
        <TextField label={t("직업")} value={profile.job} onValue={(job) => onChange({ job })} />
      </Pair>
      <TextField label={t("한 줄 소개")} value={profile.tagline} onValue={(tagline) => onChange({ tagline })} />
      <h2 className="mt-3 mb-1.5 border-t pt-5 text-base font-bold text-heading">{t("링크 · 연락처")}</h2>
      <Note>{t("사이트 이름과 주소를 적으면 버튼이 됩니다. 적은 순서대로 나옵니다.")}</Note>
      <LinksField links={profile.links} onChange={(links) => onChange({ links })} />
      <TextField
        label={t("이메일")}
        type="email"
        inputMode="email"
        autoCapitalize="off"
        spellCheck={false}
        value={profile.email}
        onValue={(email) => onChange({ email })}
      />
      <TextField label={t("연락처 제목")} value={profile.contactTitle} onValue={(contactTitle) => onChange({ contactTitle })} />
      <h2 className="mt-3 mb-1.5 border-t pt-5 text-base font-bold text-heading">{t("정보 화면")}</h2>
      <SwitchRow
        label={t("글 기록(잔디) 보이기")}
        help={t("끄면 본문에서 감추고, 다시 켜면 있던 자리에 나옵니다")}
        checked={hasCalendar(body)}
        onChange={(isOn) => onBody(switchCalendar(body, isOn))}
      />
    </div>
  );
}

const Pair = ({ children }: { children: ReactNode }) => <div className="lg:flex lg:gap-3">{children}</div>;
const Note = ({ children }: { children: ReactNode }) => <p className="mb-4 text-[13px] leading-relaxed text-text-dim">{children}</p>;

const BUTTON = cn(buttonStyle("outline"), "h-11 px-3.5 text-base font-normal text-text lg:h-8 lg:text-sm");

type AvatarFieldProps = { path: string; token: string; onExpire: () => void; onChange: (path: string) => void };

function AvatarField({ path, token, onExpire, onChange }: AvatarFieldProps) {
  const { t } = useTranslation();
  const photos = usePhotos();
  const { isPreparing, problem, chosen, pick, submit, close } = useProfilePhoto({ token, onExpire, onPhoto: onChange });
  return (
    <>
      <div className="mb-4 flex items-center gap-4">
        {path ? (
          <img
            src={photos.get(path)?.url ?? toPhotoSrc(path)}
            alt={t("프로필 사진")}
            width={72}
            height={72}
            className="size-18 shrink-0 rounded-lg bg-white object-cover"
          />
        ) : (
          <span className="flex size-18 shrink-0 items-center justify-center rounded-lg border border-dashed border-field-line text-text-dim">
            <Icon name="person" size={30} />
          </span>
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <FileButton label={path ? t("프로필 사진 바꾸기") : t("프로필 사진 고르기")} disabled={isPreparing} onFile={pick} className={BUTTON}>
              <Icon name="image" size={15} />
              {isPreparing ? t("준비하는 중…") : path ? t("사진 바꾸기") : t("사진 고르기")}
            </FileButton>
            {path && (
              <button type="button" disabled={isPreparing} onClick={() => onChange("")} className={BUTTON}>
                {t("사진 빼기")}
              </button>
            )}
          </div>
          {!path && <p className="mt-2 text-[13px] leading-relaxed text-text-dim">{t("정보 화면과 공유 그림에서 사진 자리가 없어집니다.")}</p>}
        </div>
      </div>
      <PhotoFitDialog photo={chosen} onSubmit={submit} onClose={close} />
      {problem && (
        <p role="alert" className="mb-3.5 text-[13px] leading-normal text-hash">
          {problem}
        </p>
      )}
    </>
  );
}
