import { SiteIcon } from "@/components/ui/site-icon";
import { T } from "@/components/ui/t";
import { withBase } from "@/config/base-path";
import { site } from "@/config/site";
import { t } from "@/lib/i18n";
import type { Profile } from "@/lib/profile";
import { readLinks } from "@/lib/sites";
import { skillsImage } from "@/lib/skills";
import { cn } from "@/lib/utils";
import { EmojiTitle } from "./emoji-title";
import { DetailHeader, DetailSection } from "./detail";

/* 정보 화면과 글 관리의 미리보기가 함께 쓴다 */

const OUTSIDE = { target: "_blank", rel: "noopener noreferrer" };

/** 맨 앞의 것만 눈에 띄게 칠한다 */
export const LinkButtons = ({ links }: { links: ReturnType<typeof readLinks> }) =>
  links.map(({ name, url, icon }, index) => (
    <a
      key={index}
      href={url}
      {...OUTSIDE}
      className={cn(
        "flex min-h-10 max-w-full items-center gap-[7px] rounded-[3px] px-[13px] py-1 text-sm/5 transition-[filter] hover:brightness-110 active:brightness-95 lg:min-h-7 lg:px-[11px] lg:text-[13px]/5",
        index === 0 ? "bg-remote text-white" : "bg-selected text-text-strong",
      )}
    >
      <SiteIcon icon={icon} size={16} />
      {/* 13px 글자는 줄의 가운데보다 조금 위에 그려진다. 줄 높이가 홀수이면 버튼이 놓인 자리에 따라서도 어긋난다 */}
      <span className="relative lg:top-px">{name}</span>
    </a>
  ));

type ProfileHeaderProps = { profile: Profile; /** 아직 올리지 않은 사진의 주소 */ avatar?: string; postCount: number };

export function ProfileHeader({ profile, avatar = profile.avatar, postCount }: ProfileHeaderProps) {
  const links = readLinks(profile.links);
  return (
    <div className="@container">
      <DetailHeader
        stacks
        icon={avatar && <img src={withBase(avatar)} alt="" width={128} height={128} className="size-full bg-white object-cover" />}
        name={profile.name}
        meta={[site.title, profile.job, <T key="posts" k="글 {{count}}" values={{ count: postCount }} />]}
        description={profile.tagline}
        actions={links.length > 0 && <LinkButtons links={links} />}
      />
      <hr className="mt-1 mb-5 lg:mb-[26px]" />
    </div>
  );
}

export function ProfileContact({ contactTitle, links, email }: Pick<Profile, "contactTitle" | "links" | "email">) {
  const contacts = [
    { icon: "gmail", name: t("이메일"), href: email && `mailto:${email}` },
    { icon: "linkedin", name: "LinkedIn", href: readLinks(links).find(({ icon }) => icon === "linkedin")?.url },
  ].filter(({ href }) => href);
  if (!contacts.length) return null;
  return (
    <DetailSection title={contactTitle && <EmojiTitle text={contactTitle} />}>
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
