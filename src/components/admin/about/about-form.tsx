"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { usePhotos } from "@/hooks/use-photos";
import { useProfilePhoto } from "@/hooks/use-profile-photo";
import type { Profile } from "@/lib/profile";
import { toImageUrl } from "@/lib/admin/preview";
import { cn } from "@/lib/utils";
import { FIELD } from "../editor/field";
import { TextField } from "../editor/text-field";
import { FileButton } from "./file-button";
import { SECTIONS, type SectionId } from "./sections";
import { SkillField } from "./skill-field";
import { SMALL } from "./style";

/** 모든 화면의 메뉴에 나오는 그림이라 작게 줄인다. 가장 크게 보이는 곳이 128px 이다 */
const AVATAR_WIDTH = 384;
const ADDRESS = { type: "url", inputMode: "url", autoCapitalize: "off", spellCheck: false } as const;

type AboutFormProps = { profile: Profile; token: string; onChange: (change: Partial<Profile>) => void; onExpire: () => void };

export function AboutForm({ profile, token, onChange, onExpire }: AboutFormProps) {
  const { links, intro } = profile;
  const setLink = (key: keyof Profile["links"]) => (value: string) => onChange({ links: { ...links, [key]: value } });
  return (
    <>
      <Section id="profile">
        <AvatarField path={profile.avatar} token={token} onExpire={onExpire} onChange={(avatar) => onChange({ avatar })} />
        <Pair>
          <TextField label="이름" value={profile.name} onValue={(name) => onChange({ name })} />
          <TextField label="직업" value={profile.job} onValue={(job) => onChange({ job })} />
        </Pair>
        <TextField label="한 줄 소개" value={profile.tagline} onValue={(tagline) => onChange({ tagline })} />
      </Section>
      <Section id="links">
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
      </Section>
      <Section id="image">
        <ImageField image={profile.image} token={token} onExpire={onExpire} onChange={(image) => onChange({ image })} />
      </Section>
      <Section id="intro">
        <TextField label="제목" value={intro.title} onValue={(title) => onChange({ intro: { ...intro, title } })} />
        <label className="mb-3.5 block text-[13px] text-text-dim">
          내용
          <textarea
            value={intro.content.join("\n")}
            onChange={(event) => onChange({ intro: { ...intro, content: event.target.value.split("\n") } })}
            className={cn(FIELD, "thin-scroll mt-[5px] block h-[190px] resize-y py-2 leading-[1.7]")}
          />
        </label>
        <Note>굵게, 링크 같은 문법은 글 쓰기와 같습니다.</Note>
      </Section>
      <Section id="skills">
        <Note>아이콘은 skillicons.dev에 있는 것만 쓸 수 있습니다. 넣은 아이콘을 누르면 순서를 바꾸거나 뺍니다.</Note>
        <SkillField label="공부하는 기술" value={profile.tech} onChange={(tech) => onChange({ tech })} />
        <SkillField label="쓰는 도구" value={profile.tools} onChange={(tools) => onChange({ tools })} />
      </Section>
    </>
  );
}

const Section = ({ id, children }: { id: SectionId; children: ReactNode }) => (
  <section data-section={id} aria-labelledby={`about-${id}`} className="border-t pt-[22px] pb-3.5 first:border-t-0 first:pt-0">
    <h2 id={`about-${id}`} className="mb-3.5 text-lg font-bold text-heading">
      {SECTIONS.find((section) => section.id === id)!.name}
    </h2>
    {children}
  </section>
);

const Pair = ({ children }: { children: ReactNode }) => <div className="lg:flex lg:gap-3">{children}</div>;
const Note = ({ children }: { children: ReactNode }) => <p className="-mt-1 mb-3.5 text-[13px] leading-normal text-text-dim">{children}</p>;
const Problem = ({ children }: { children: string }) =>
  children && (
    <p role="alert" className="mb-3.5 text-[13px] leading-normal text-hash">
      {children}
    </p>
  );

type PictureProps<T> = { token: string; onExpire: () => void; onChange: (value: T) => void };

function AvatarField({ path, token, onExpire, onChange }: PictureProps<string> & { path: string }) {
  const photos = usePhotos();
  const { isPreparing, problem, pick } = useProfilePhoto({ token, maxWidth: AVATAR_WIDTH, onExpire, onPhoto: onChange });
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
        <FileButton label="프로필 사진 바꾸기" disabled={isPreparing} onFile={pick} className={cn(SMALL, "lg:px-3.5")}>
          <Icon name="image" size={15} />
          {isPreparing ? "준비하는 중…" : "사진 바꾸기"}
        </FileButton>
      </div>
      <Problem>{problem}</Problem>
    </>
  );
}

function ImageField({ image, token, onExpire, onChange }: PictureProps<Profile["image"]> & { image: Profile["image"] }) {
  const photos = usePhotos();
  const { isPreparing, problem, pick } = useProfilePhoto({
    token,
    onExpire,
    onPhoto: (path) => onChange({ path, alt: image?.alt ?? "" }),
  });
  if (!image) {
    return (
      <>
        <FileButton
          label="움짤 고르기"
          disabled={isPreparing}
          onFile={pick}
          className="mb-3.5 flex h-[110px] items-center justify-center gap-2 rounded-md border border-dashed border-field-line text-sm text-text-dim transition-colors hover:bg-hover"
        >
          <Icon name="image" size={16} />
          {isPreparing ? "준비하는 중…" : "움짤이나 사진 고르기"}
        </FileButton>
        <Problem>{problem}</Problem>
      </>
    );
  }
  return (
    <>
      <img src={photos.get(image.path)?.url ?? toImageUrl(image.path)} alt={image.alt} className="mb-2.5 h-auto w-full max-w-[300px] rounded-md" />
      <div className="mb-3.5 flex gap-2">
        <FileButton label="움짤 바꾸기" disabled={isPreparing} onFile={pick} className={cn(SMALL, "lg:px-3.5")}>
          <Icon name="image" size={15} />
          {isPreparing ? "준비하는 중…" : "바꾸기"}
        </FileButton>
        <button type="button" onClick={() => onChange(null)} className={SMALL}>
          빼기
        </button>
      </div>
      <Problem>{problem}</Problem>
      <TextField label="설명" placeholder="그림을 못 보는 사람에게 읽어 주는 말" value={image.alt} onValue={(alt) => onChange({ ...image, alt })} />
    </>
  );
}
