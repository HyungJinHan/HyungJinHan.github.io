"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { usePhotos } from "@/hooks/use-photos";
import { useProfilePhoto } from "@/hooks/use-profile-photo";
import type { AboutDocument } from "@/lib/admin/about";
import { hasCalendar, switchCalendar } from "@/lib/admin/calendar-text";
import { toImageUrl } from "@/lib/admin/preview";
import type { Profile } from "@/lib/profile";
import { cn } from "@/lib/utils";
import { SwitchRow } from "../editor/switch-row";
import { TextField } from "../editor/text-field";
import { FileButton } from "./file-button";

const ADDRESS = { type: "url", inputMode: "url", autoCapitalize: "off", spellCheck: false } as const;

type ProfilePaneProps = { document: AboutDocument; token: string; onChange: (change: Partial<Profile>) => void; onBody: (body: string) => void; onExpire: () => void };

export function ProfilePane({ document: { body, ...profile }, token, onChange, onBody, onExpire }: ProfilePaneProps) {
  const { links } = profile;
  const setLink = (key: keyof Profile["links"]) => (value: string) => onChange({ links: { ...links, [key]: value } });
  return (
    <div className="thin-scroll h-full overflow-x-hidden overflow-y-auto px-4 pt-[18px] pb-8 break-keep lg:px-7 lg:pt-5 lg:pb-10">
      <Note>글쓴이 이름과 프로필 메뉴, 검색 결과에도 쓰여서 칸으로 나누어 적습니다.</Note>
      <AvatarField path={profile.avatar} token={token} onExpire={onExpire} onChange={(avatar) => onChange({ avatar })} />
      <Pair>
        <TextField label="이름" value={profile.name} onValue={(name) => onChange({ name })} />
        <TextField label="직업" value={profile.job} onValue={(job) => onChange({ job })} />
      </Pair>
      <TextField label="한 줄 소개" value={profile.tagline} onValue={(tagline) => onChange({ tagline })} />
      <h2 className="mt-3 mb-1.5 border-t pt-5 text-base font-bold text-heading">링크 · 연락처</h2>
      <Note>비워 두면 그 버튼은 나오지 않습니다.</Note>
      <Pair>
        <TextField label="GitHub" {...ADDRESS} value={links.github} onValue={setLink("github")} />
        <TextField label="LinkedIn" {...ADDRESS} value={links.linkedin} onValue={setLink("linkedin")} />
      </Pair>
      <Pair>
        <TextField label="Resume" {...ADDRESS} value={links.resume} onValue={setLink("resume")} />
        <TextField label="이메일" {...ADDRESS} type="email" inputMode="email" value={links.email} onValue={setLink("email")} />
      </Pair>
      <TextField label="연락처 제목" value={profile.contactTitle} onValue={(contactTitle) => onChange({ contactTitle })} />
      <h2 className="mt-3 mb-1.5 border-t pt-5 text-base font-bold text-heading">정보 화면</h2>
      <SwitchRow
        label="글 기록(잔디) 보이기"
        help="끄면 본문에서 감추고, 다시 켜면 있던 자리에 나옵니다"
        checked={hasCalendar(body)}
        onChange={(isOn) => onBody(switchCalendar(body, isOn))}
      />
    </div>
  );
}

const Pair = ({ children }: { children: ReactNode }) => <div className="lg:flex lg:gap-3">{children}</div>;
const Note = ({ children }: { children: ReactNode }) => <p className="mb-4 text-[13px] leading-relaxed text-text-dim">{children}</p>;

type AvatarFieldProps = { path: string; token: string; onExpire: () => void; onChange: (path: string) => void };

function AvatarField({ path, token, onExpire, onChange }: AvatarFieldProps) {
  const photos = usePhotos();
  const { isPreparing, problem, pick } = useProfilePhoto({ token, onExpire, onPhoto: onChange });
  return (
    <>
      <div className="mb-4 flex items-center gap-4">
        <img
          src={photos.get(path)?.url ?? toImageUrl(path)}
          alt="프로필 사진"
          width={72}
          height={72}
          className="size-18 rounded-lg bg-white object-cover"
        />
        <FileButton
          label="프로필 사진 바꾸기"
          disabled={isPreparing}
          onFile={pick}
          className={cn(buttonStyle("outline"), "h-11 px-3.5 text-base font-normal text-text lg:h-8 lg:text-sm")}
        >
          <Icon name="image" size={15} />
          {isPreparing ? "준비하는 중…" : "사진 바꾸기"}
        </FileButton>
      </div>
      {problem && (
        <p role="alert" className="mb-3.5 text-[13px] leading-normal text-hash">
          {problem}
        </p>
      )}
    </>
  );
}
