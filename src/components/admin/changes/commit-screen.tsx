"use client";

import { useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { FileTab, TabBar } from "@/components/editor/tab-bar";
import { BackLink } from "@/components/editor/top-bar";
import { Icon } from "@/components/icons";
import { useCommit } from "@/hooks/use-commit";
import { COMMIT_FILE_LIMIT, type Commit } from "@/lib/admin/github";
import type { MadeCommit } from "@/lib/update/made";
import type { ManagedPost } from "@/lib/admin/posts";
import { changesPath } from "@/lib/admin/route";
import type { Account } from "../account-menu";
import { AdminBar } from "../admin-bar";
import { AdminShell } from "../admin-shell";
import { AccountStatus, DemoBar } from "../demo-badge";
import { LoadFailed } from "../editor/load-failed";
import { CloseTab, ListTab } from "../list-tab";
import { MobileNav } from "../mobile-nav";
import { CommitFileRow } from "./commit-file";
import { toTime } from "./commit-history";

/** 바뀐 파일이 이보다 많으면 접어 둔다 */
const FEW = 5;

type CommitViewProps = {
  sha: string;
  /** 커밋 기록에서 이미 읽은 것. 바뀐 파일을 받는 동안 제목부터 보인다 */
  known?: MadeCommit;
  posts: ManagedPost[];
  token: string;
  onExpire: () => void;
};

const titleOf = (sha: string, item?: Commit) => item?.commit.message.split("\n")[0] ?? sha.slice(0, 7);

/** 커밋의 탭. 머리말(feat: 등)은 뺀다 */
export function CommitTab({ sha, known }: Pick<CommitViewProps, "sha" | "known">) {
  const title = titleOf(sha, known);
  return (
    <FileTab icon={<Icon name="commit" size={14} />} title={title.replace(/^[a-z]+(\([^)]*\))?!?: /, "")} hint={title}>
      <CloseTab />
    </FileTab>
  );
}

/** 커밋 하나에서 바뀐 글과 파일 */
export function CommitView({ sha, known, posts, token, onExpire }: CommitViewProps) {
  const { t } = useTranslation();
  const { detail, failure, retry } = useCommit({ sha, token, onExpire, isKnown: known?.files !== undefined });
  const item = detail ?? known;
  const files = detail?.files ?? known?.files;
  const titles = new Map(posts.map(({ file, title }) => [file, title]));
  return (
    <>
      {!files && !failure && <div aria-hidden="true" className="progress" />}
      <div className="flex min-h-0 flex-1 flex-col lg:overflow-y-auto">
        {item && (
          <header className="px-4 pt-4 pb-[18px] lg:px-5 lg:pt-5">
            <h1 className="text-lg leading-normal font-semibold wrap-anywhere text-text-strong">{titleOf(sha, item)}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-sm text-text-dim lg:text-[13px]">
              <time dateTime={item.commit.committer.date}>{toTime(item.commit.committer.date)}</time>
              <span className="font-mono">{sha.slice(0, 7)}</span>
              {files && <span>{files.length < COMMIT_FILE_LIMIT ? t("파일 {{count}}개", { count: files.length }) : t("파일 {{limit}}개 이상", { limit: COMMIT_FILE_LIMIT })}</span>}
              {item.html_url && (
                <a href={item.html_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-link hover:underline max-lg:py-1">
                  {t("GitHub에서 보기")}
                  <Icon name="external" size={13} />
                </a>
              )}
            </p>
          </header>
        )}
        {failure && <LoadFailed title={t("커밋을 불러오지 못했습니다")} message={failure} onRetry={retry} />}
        {files?.map((file) => (
          <CommitFileRow key={`${sha} ${file.filename}`} file={file} title={titles.get(file.filename)} token={token} defaultOpen={files.length <= FEW} />
        ))}
        {files?.length === 0 && <p className="border-t px-4 py-4 text-sm text-text-dim lg:px-5">{t("이 커밋에서 바뀐 파일이 없습니다.")}</p>}
      </div>
    </>
  );
}

type CommitScreenProps = CommitViewProps & { account: Account; changeCount: number; /** 이 커밋을 반영하고 있을 때 휴대폰에 보일 줄 */ progress?: ReactNode };

export function CommitScreen({ account, changeCount, progress, ...view }: CommitScreenProps) {
  const { t } = useTranslation();
  // 휴대폰에서 목록을 내려 둔 채로 열어도 맨 위부터 보인다
  useEffect(() => {
    scrollTo(0, 0);
  }, [view.sha]);
  return (
    <AdminShell
      account={account}
      screen="commit"
      changeCount={changeCount}
      status={
        <>
          <AccountStatus login={account.login} />
          <span className="ml-auto">{t("글 {{count}}개", { count: view.posts.length })}</span>
        </>
      }
    >
      <AdminBar account={account} title={t("커밋")} back={<BackLink href={changesPath()} label={t("변경 사항으로")} />}>
        <DemoBar />
      </AdminBar>
      <main className="flex min-h-[calc(100dvh-var(--spacing-nav))] flex-col px-safe pb-nav transition-[left] duration-200 lg:fixed lg:inset-x-0 lg:top-title lg:bottom-progress lg:left-side lg:min-h-0 lg:p-0">
        <TabBar>
          <ListTab />
          <CommitTab {...view} />
        </TabBar>
        {progress}
        <CommitView {...view} />
      </main>
      <MobileNav screen="changes" changeCount={changeCount} />
    </AdminShell>
  );
}
