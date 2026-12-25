"use client";

import { useTranslation } from "react-i18next";
import { useScrollValue } from "@/hooks/use-scroll";
import { releaseId } from "@/lib/template/versions";
import { cn } from "@/lib/utils";

/** 제목이 화면 위쪽 이만큼 안에 들어오면 그 버전을 읽고 있다고 본다 */
const READING_LINE = 140;

/** 오른쪽의 버전 목록. 읽고 있는 버전을 칠한다 */
export function VersionList({ releases }: { releases: { version: string; date: string }[] }) {
  const { t } = useTranslation();
  const reading = useScrollValue(
    () => releases.findLast(({ version }) => (document.getElementById(releaseId(version))?.getBoundingClientRect().top ?? Infinity) <= READING_LINE)?.version ?? releases[0].version,
    releases[0].version,
  );
  return (
    <nav aria-label={t("버전")} className="mb-6">
      <h2 className="mb-3 text-[13px] font-bold text-heading">{t("버전")}</h2>
      {releases.map(({ version, date }) => (
        <a
          key={version}
          href={`#${releaseId(version)}`}
          aria-current={version === reading ? "location" : undefined}
          className={cn(
            "flex justify-between rounded px-2 py-[5px] font-mono text-[13px] transition-colors",
            version === reading ? "bg-selected text-text-strong" : "hover:bg-hover",
          )}
        >
          v{version}
          <span className="text-text-dim">{date.replaceAll("-", ".")}</span>
        </a>
      ))}
    </nav>
  );
}
