"use client";

import { Popover } from "radix-ui";
import type { ReactNode } from "react";
import { GitHubIcon, Icon } from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { Tip } from "@/components/ui/tip";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

/** 주소의 마지막 부분이 그곳에서 쓰는 이름이다 */
const accountName = (url: string) => url.split("/").filter(Boolean).at(-1) ?? "";

const ALL_LINKS: { icon: ReactNode; name: string; detail: string; href: string }[] = [
  { icon: <GitHubIcon />, name: "GitHub", detail: accountName(site.links.github), href: site.links.github },
  { icon: <Icon name="linkedin" />, name: "LinkedIn", detail: accountName(site.links.linkedin), href: site.links.linkedin },
  { icon: <Icon name="resume" />, name: "Resume", detail: "About Me", href: site.links.resume },
  { icon: <Icon name="rss" />, name: "RSS", detail: "feed.xml", href: "/feed.xml" },
];
const LINKS = ALL_LINKS.filter(({ href }) => href);

type ProfileMenuProps = { side: "right" | "bottom"; className: string; imageClass: string };

export function ProfileMenu({ side, className, imageClass }: ProfileMenuProps) {
  const trigger = (
    <Popover.Trigger aria-label="프로필과 사이트 링크" className={className}>
      <Avatar className={cn("ring-1 ring-field-line dark:ring-0", imageClass)} />
    </Popover.Trigger>
  );
  return (
    <Popover.Root>
      {side === "right" ? <Tip label="프로필과 링크">{trigger}</Tip> : trigger}
      <Popover.Portal>
        <Popover.Content
          side={side}
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 w-[272px] rounded-lg border border-field-line bg-widget p-1.5 text-text shadow-[0_4px_16px_rgb(0_0_0/.3)] outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in"
        >
          <div className="mb-1.5 flex items-center gap-3 border-b px-2.5 pt-2 pb-3">
            <Avatar className="size-11 border border-field-line" />
            <div className="text-[15px] lg:text-xs">
              <div className="text-[17px] font-bold text-text-strong lg:text-sm">{site.author}</div>
              <div className="text-text-dim">{site.title}</div>
            </div>
          </div>
          {LINKS.map(({ icon, name, detail, href }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center gap-3 rounded px-2.5 text-base transition-colors hover:bg-hover active:bg-selected lg:h-[34px] lg:text-[13px]"
            >
              {icon}
              <span>{name}</span>
              <span className="flex-1 truncate text-[15px] text-text-dim lg:text-xs">{detail}</span>
              <Icon name="external" size={13} className="shrink-0 text-text-dim" />
            </a>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
