"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { template, templateLinks } from "@/config/template";
import { SECTION_TITLE } from "@/lib/releases";
import { scrollBoxOf, scrollStyle } from "@/lib/scroll-box";
import { minorOf, type ReleaseGroup } from "@/lib/template/versions";
import { cn } from "@/lib/utils";
import { ReleaseItems, ReleaseSections } from "./release-sections";

const LINK = "text-link hover:underline";
const HEADING = "text-lg leading-[1.5] font-bold text-heading";

const FLASH = "color-mix(in srgb, var(--accent) 14%, transparent)";

type ReleaseNotesProps = {
  groups: ReleaseGroup[];
  /** 여기에 없는 버전이 더 있다 */
  hasOlder: boolean;
  /** 고른 버전. 없으면 맨 앞의 것 */
  version?: string;
  toHref: (version: string) => string;
  contact: (link: { className: string; children: ReactNode }) => ReactNode;
};

/** VS Code 의 릴리스 정보처럼 한 버전씩 보인다. 설명 사이트와 글 관리가 함께 쓴다 */
export function ReleaseNotes({ groups, hasOlder, version, toHref, contact }: ReleaseNotesProps) {
  const { t } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const { id, main, updates } = groups.find((group) => version && group.id === minorOf(version)) ?? groups[0];
  const [first, ...rest] = main.sections;

  const lastId = useRef<string>(undefined);
  /** 고른 버전으로 옮기고, 어디인지 알 수 있게 잠깐 밝힌다 */
  const point = useCallback((version: string) => {
    const target = root.current!.querySelector<HTMLElement>(`[data-release="${version}"]`);
    if (!target) return void (scrollBoxOf(root.current!).scrollTop = 0);
    // 다른 버전의 화면에서 왔으면 그 사이의 글은 보던 것이 아니다
    target.scrollIntoView({ behavior: lastId.current === minorOf(version) ? scrollStyle() : "auto" });
    target.firstElementChild!.animate([{ backgroundColor: FLASH }, { backgroundColor: FLASH, offset: 0.6 }, { backgroundColor: "transparent" }], 2000);
  }, []);
  useEffect(() => {
    if (version) point(version);
    lastId.current = id;
  }, [version, id, point]);

  return (
    <div ref={root} className="mx-auto max-w-[860px] text-base leading-[1.75] break-keep lg:text-[15px]">
      <h1 className="border-b pb-3 text-[26px] leading-[1.3] text-heading lg:text-[30px]">
        {template.name} {id}
      </h1>
      <p className="mt-4 text-text-dim">
        <a href={templateLinks.olderReleases} target="_blank" rel="noopener noreferrer" className={LINK}>
          GitHub
        </a>
        <span aria-hidden="true" className="px-2">
          |
        </span>
        {contact({ className: LINK, children: t("문의하기") })}
      </p>
      <p className="mt-2 text-text-dim italic">
        {t("릴리스 날짜")}: <time dateTime={main.date}>{main.date.replaceAll("-", ".")}</time>
      </p>
      {updates.map((update) => (
        <p key={update.version} className="mt-2">
          <b className="text-text-strong">{t("업데이트 {{version}}", { version: update.version })}:</b>{" "}
          {/* 이미 고른 것을 다시 누르면 주소가 그대로라 직접 옮긴다 */}
          <a href={toHref(update.version)} onClick={() => update.version === version && point(version)} className={LINK}>
            {t(update.title)}
          </a>
        </p>
      ))}
      <section className="mt-6 rounded-md border border-field-line px-4 py-4 lg:px-5">
        <h2 className={HEADING}>{t(main.title)}</h2>
        {main.intro && <p className="mt-1">{t(main.intro)}</p>}
        <h3 className="mt-2 mb-1 font-bold text-text-strong">{t(SECTION_TITLE[first.kind])}</h3>
        <ReleaseItems items={first.items} />
      </section>
      <div className="mt-8 flex flex-col-reverse gap-x-12 gap-y-8 lg:flex-row">
        <nav aria-label={t("버전")} className="shrink-0 max-lg:border-t max-lg:pt-5 lg:w-[150px]">
          <h2 className="mb-2 text-[13px] font-bold text-text-dim">{t("버전")}</h2>
          {groups.map((group) => (
            <a
              key={group.id}
              href={toHref(group.main.version)}
              aria-current={group.id === id ? "page" : undefined}
              className={cn(
                "-mx-2 flex h-11 items-center justify-between rounded px-2 font-mono text-[15px] transition-colors lg:h-[27px] lg:text-[13px]",
                group.id === id ? "bg-selected text-text-strong" : "hover:bg-hover",
              )}
            >
              {group.id}
              <time dateTime={group.main.date} className="text-text-dim">
                {group.main.date.slice(5).replace("-", ".")}
              </time>
            </a>
          ))}
          {hasOlder && (
            <a href={templateLinks.olderReleases} target="_blank" rel="noopener noreferrer" className="-mx-2 flex min-h-11 items-center justify-between gap-2 rounded px-2 text-[15px] leading-[1.4] text-link transition-colors hover:bg-hover lg:min-h-[27px] lg:text-[13px]">
              {t("이전 버전")}
              <Icon name="external" size={13} className="shrink-0" />
            </a>
          )}
        </nav>
        <div className="min-w-0 flex-1 space-y-6">
          {rest.map(({ kind, items }) => (
            <section key={kind}>
              <h2 className={cn(HEADING, "mb-1")}>{t(SECTION_TITLE[kind])}</h2>
              <ReleaseItems items={items} />
            </section>
          ))}
          {updates.map((release) => (
            <section key={release.version} data-release={release.version} className="relative isolate scroll-mt-6">
              <span aria-hidden="true" className={cn("absolute -inset-x-3 -inset-y-2 -z-10 rounded-xs border-l-[3px]", release.version === version ? "border-accent" : "border-transparent")} />
              <h2 className={HEADING}>
                {t("업데이트 {{version}}", { version: release.version })} <span className="font-medium">· {t(release.title)}</span>
              </h2>
              <ReleaseSections release={release} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
