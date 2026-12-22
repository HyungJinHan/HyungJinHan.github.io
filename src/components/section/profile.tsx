import type { ReactNode } from "react";
import { GitHubIcon, Icon } from "@/components/icons";
import { site } from "@/config/site";
import type { Profile, ProfileLinks, ProfileSkills } from "@/lib/profile";
import { slugify } from "@/lib/posts/slug";
import { skillName, skillsImage } from "@/lib/skills";
import { cn } from "@/lib/utils";
import { AboutTabs } from "./about-tabs";
import { AnimatedEmoji } from "./animated-emoji";
import { DetailHeader, DetailSection } from "./detail";

/* 정보 화면과 글 관리의 미리보기가 함께 쓴다 */

const OUTSIDE = { target: "_blank", rel: "noopener noreferrer" };

const BUTTONS = [
  { key: "github", name: "GitHub", icon: <GitHubIcon size={15} /> },
  { key: "linkedin", name: "LinkedIn", icon: <Icon name="linkedin" size={15} /> },
  { key: "resume", name: "Resume", icon: <Icon name="resume" size={15} /> },
] as const;

type ProfileHeaderProps = { profile: Profile; /** 아직 올리지 않은 사진의 주소 */ avatar?: string; postCount: number };

export function ProfileHeader({ profile, avatar = profile.avatar, postCount }: ProfileHeaderProps) {
  const buttons = BUTTONS.filter(({ key }) => profile.links[key]);
  return (
    <DetailHeader
      icon={<img src={avatar} alt="" width={128} height={128} className="size-full bg-white object-cover" />}
      name={profile.name}
      meta={[site.title, profile.job, `글 ${postCount}`]}
      description={profile.tagline}
      actions={
        buttons.length > 0 &&
        buttons.map(({ key, name, icon }) => (
          <a
            key={key}
            href={profile.links[key]}
            {...OUTSIDE}
            className={cn(
              "flex h-10 items-center gap-[7px] rounded-[3px] px-[13px] text-sm transition-[filter] hover:brightness-110 active:brightness-95 lg:h-7 lg:px-[11px] lg:text-[13px]",
              key === "github" ? "bg-remote text-white" : "bg-selected text-text-strong",
            )}
          >
            {icon}
            {name}
          </a>
        ))
      }
    />
  );
}

type ProfileTabsProps = { profile: Profile; cover: ReactNode; /** 소개 글을 바꾼 HTML */ intro: string; /** 소개 글 아래 */ children: ReactNode };

export function ProfileTabs({ profile, cover, intro, children }: ProfileTabsProps) {
  const skills = [profile.tech, profile.tools].filter(({ icons }) => icons.length > 0);
  return (
    <AboutTabs
      tabs={[
        {
          name: "소개",
          content: (
            <>
              {cover && <div className="post-content about-content mb-12">{cover}</div>}
              <div className="post-content about-content">
                <Title text={profile.intro.title} />
                <div dangerouslySetInnerHTML={{ __html: intro }} />
              </div>
              {children}
            </>
          ),
        },
        ...(skills.length
          ? [
              {
                name: "기술",
                content: (
                  <div className="post-content about-content">
                    {skills.map((group, index) => (
                      <Skills key={index} {...group} />
                    ))}
                  </div>
                ),
              },
            ]
          : []),
      ]}
    />
  );
}

const LAST_EMOJI = /^(.*?)\s*(\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*)$/u;

/** 제목 끝의 이모지는 움직이는 그림으로 바꾼다 */
function Title({ text }: { text: string }) {
  if (!text) return null;
  const [, name = text, emoji] = LAST_EMOJI.exec(text) ?? [];
  return (
    <h2 id={slugify(name) || undefined}>
      <strong>{name}</strong>
      {emoji && (
        <>
          {"\u00a0\u00a0"}
          <AnimatedEmoji key={emoji} emoji={emoji} />
        </>
      )}
    </h2>
  );
}

const Skills = ({ title, icons }: ProfileSkills) => (
  <>
    <Title text={title} />
    <p>
      <a href="https://skillicons.dev" {...OUTSIDE}>
        <img src={skillsImage(icons)} alt={icons.map(skillName).join(", ")} loading="lazy" decoding="async" />
      </a>
    </p>
  </>
);

export function ProfileContact({ links: { email, linkedin } }: { links: ProfileLinks }) {
  const contacts = [
    { icon: "gmail", name: "이메일", href: email && `mailto:${email}` },
    { icon: "linkedin", name: "LinkedIn", href: linkedin },
  ].filter(({ href }) => href);
  if (!contacts.length) return null;
  return (
    <DetailSection title="연락처 💌">
      <div className="flex gap-1.5">
        {contacts.map(({ icon, name, href }) => (
          <a key={icon} href={href} {...OUTSIDE}>
            <img src={skillsImage([icon])} alt={name} width={40} height={40} loading="lazy" decoding="async" />
          </a>
        ))}
      </div>
    </DetailSection>
  );
}
