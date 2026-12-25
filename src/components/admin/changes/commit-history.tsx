"use client";

import { useTranslation } from "react-i18next";
import { Dot } from "@/components/editor/timeline";
import { Icon } from "@/components/icons";
import { admin } from "@/config/admin";
import type { Commit } from "@/lib/admin/github";
import { formatDate } from "@/lib/posts/date";
import { cn } from "@/lib/utils";
import { ListSection } from "./list-section";

const ROW = "flex h-12 items-center gap-2.5 pr-4 pl-6 text-[15px] lg:h-7 lg:pr-3.5 lg:pl-5 lg:text-[13px]";
const LINK = "transition-colors hover:bg-hover active:bg-selected";

const pad = (value: number) => String(value).padStart(2, "0");

/** 보는 사람의 시각. 올해가 아니면 연도까지 적고 시각은 뺀다 */
function toTime(iso: string) {
  const date = new Date(iso);
  if (date.getFullYear() !== new Date().getFullYear()) return formatDate(date);
  return `${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

type CommitHistoryProps = { /** 아직 읽는 중이면 없고, 읽지 못했으면 null */ commits?: Commit[] | null; className?: string };

/** 블로그 저장소의 최근 커밋. 누르면 GitHub 에서 바뀐 내용을 본다 */
export function CommitHistory({ commits, className }: CommitHistoryProps) {
  const { t } = useTranslation();
  const notice = commits === undefined ? t("커밋 기록을 불러오는 중입니다.") : !commits ? t("커밋 기록을 불러오지 못했습니다. GitHub에서는 볼 수 있습니다.") : !commits.length && t("아직 커밋이 없습니다.");
  return (
    <ListSection name={t("커밋 기록")} className={cn("border-t pt-1", className)}>
      {notice && <p className="px-6 py-2 text-[15px] break-keep text-text-dim lg:px-5 lg:py-1 lg:text-[13px]">{notice}</p>}
      <ol>
        {commits?.map(({ sha, html_url, commit: { message, committer } }, index) => {
          const [title] = message.split("\n");
          const row = (
            <>
              <Dot first={index === 0} last={index === commits.length - 1} />
              <span className="min-w-0 flex-1 truncate">{title}</span>
              <time dateTime={committer.date} className="shrink-0 text-[13px] text-text-dim tabular-nums lg:text-xs">
                {toTime(committer.date)}
              </time>
            </>
          );
          return (
            <li key={sha}>
              {html_url ? (
                <a href={html_url} target="_blank" rel="noopener noreferrer" title={title} className={cn(ROW, LINK)}>
                  {row}
                </a>
              ) : (
                <div title={title} className={ROW}>
                  {row}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <a href={`https://github.com/${admin.repo}/commits/${admin.branch}`} target="_blank" rel="noopener noreferrer" className={cn(ROW, LINK, "gap-1.5 text-link lg:h-[34px]")}>
        {t("GitHub에서 모두 보기")}
        <Icon name="external" size={13} />
      </a>
    </ListSection>
  );
}
