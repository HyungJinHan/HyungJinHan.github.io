"use client";

import { useEffect, useLayoutEffect, useState, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { FileTab, TabBar } from "@/components/editor/tab-bar";
import { Icon } from "@/components/icons";
import { Bone } from "@/components/state/bone";
import { ReleaseNotes } from "@/components/template/release-notes";
import { buttonStyle } from "@/components/ui/button";
import { templateLinks } from "@/config/template";
import { changesPath, CONTACT_PATH, releasePath, UPDATE_PATH } from "@/lib/admin/route";
import { RECENT_COUNT, RELEASES, type Release } from "@/lib/releases";
import { setAdminSide } from "@/hooks/use-admin-side";
import { useSetting } from "@/hooks/use-root-data";
import { isDesktop } from "@/hooks/use-media";
import { fetchReleases } from "@/lib/template/fetch";
import { groupReleases, releasesBetween } from "@/lib/template/versions";
import { createRemote } from "@/lib/update/remote";
import { canRevert } from "@/lib/update/revert";
import type { Account } from "../account-menu";
import { AdminBar } from "../admin-bar";
import { AdminShell } from "../admin-shell";
import { AccountStatus, DemoBar } from "../demo-badge";
import { CloseTab, ListTab } from "../list-tab";
import { MobileNav } from "../mobile-nav";
import { useTemplateNews } from "./template-news";

type ReleasesScreenProps = { /** 주소에서 고른 버전. 없으면 가장 새것 */ version?: string; account: Account; token: string; changeCount: number; postCount: number };

/** 템플릿의 릴리스 노트. 설명 사이트의 릴리스 노트와 같은 것을 쓴다 */
export function ReleasesScreen({ version, account, token, changeCount, postCount }: ReleasesScreenProps) {
  const { t } = useTranslation();
  const newer = useNewerReleases();
  const groups = groupReleases([...(newer.releases ?? []), ...RELEASES]);
  // 휴대폰에서 목록을 내려 둔 채로 열어도 맨 위부터 보인다
  const hasVersion = version !== undefined;
  useLayoutEffect(() => {
    scrollTo(0, 0);
  }, [hasVersion]);
  return (
    <AdminShell
      account={account}
      screen="releases"
      changeCount={changeCount}
      status={
        <>
          <AccountStatus login={account.login} />
          <span className="ml-auto">{t("글 {{count}}개", { count: postCount })}</span>
        </>
      }
    >
      <AdminBar account={account} title={t("릴리스 노트")}>
        <DemoBar />
      </AdminBar>
      <main className="flex min-h-[calc(100dvh-var(--spacing-nav))] flex-col px-safe pb-nav lg:fixed lg:inset-x-0 lg:top-title lg:bottom-progress transition-[left] duration-200 lg:left-side lg:min-h-0 lg:p-0">
        <TabBar>
          <ListTab />
          <FileTab icon={<Icon name="news" size={14} />} title={t("릴리스 노트")}>
            <CloseTab />
          </FileTab>
        </TabBar>
        <div className="min-h-0 flex-1 px-4 pt-5 pb-8 lg:overflow-y-auto lg:px-9 lg:pt-6.5">
          <div className="mx-auto mb-6 max-w-[860px]">
            <VersionBar token={token} isFailed={newer.isFailed} />
          </div>
          {newer.isLoading ? (
            <div role="status" aria-label={t("불러오는 중")} className="mx-auto max-w-[860px] space-y-3">
              {[30, 50, 90, 80].map((width) => (
                <Bone key={width} className="h-4" width={width} />
              ))}
            </div>
          ) : (
            <ReleaseNotes
              groups={groups.slice(0, RECENT_COUNT)}
              hasOlder={groups.length > RECENT_COUNT}
              version={version}
              toHref={releasePath}
              contact={(props) => <a href={CONTACT_PATH} {...props} />}
            />
          )}
        </div>
      </main>
      <MobileNav screen="releases" changeCount={changeCount} />
    </AdminShell>
  );
}

/** 아직 가져오지 않은 버전의 내용은 설명 사이트에서 받는다. 쓰고 있는 버전까지는 이 블로그에 있다 */
function useNewerReleases() {
  const { i18n } = useTranslation();
  const { installed, newer } = useTemplateNews();
  const language = i18n.language;
  const latest = newer?.version;
  const [state, setState] = useState<Release[] | "failed">();
  useEffect(() => {
    if (!latest) return;
    let isCurrent = true;
    fetchReleases(language).then(
      (releases) => isCurrent && setState(releases),
      () => isCurrent && setState("failed"),
    );
    return () => {
      isCurrent = false;
    };
  }, [latest, language]);
  const releases = latest && Array.isArray(state) ? releasesBetween(state, installed, latest) : undefined;
  return { releases, isLoading: Boolean(latest) && !state, isFailed: Boolean(latest) && (state === "failed" || releases?.length === 0) };
}

/** 쓰고 있는 버전과, 새 버전이 있으면 업데이트로 가는 버튼 */
function VersionBar({ token, isFailed }: { token: string; isFailed: boolean }) {
  const { t } = useTranslation();
  const { installed, newer, mute } = useTemplateNews();
  const canGoBack = useCanGoBack(installed, token);
  const [, setExplorer] = useSetting("explorer", "open");
  /** PC 에서는 옆 칸만 연다 */
  const openChanges = (event: MouseEvent) => {
    if (!isDesktop()) return;
    event.preventDefault();
    setAdminSide("changes");
    setExplorer("open");
  };
  const current = t("쓰고 있는 버전은 {{version}}입니다.", { version: installed });
  if (!newer) {
    return (
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-3 text-[15px] text-text-dim lg:text-sm">
        <p>{current}</p>
        {canGoBack && (
          <a href={changesPath()} onClick={openChanges} className={buttonStyle("outline")}>
            {t("되돌리기")}
          </a>
        )}
      </div>
    );
  }
  return (
    <section aria-label={t("새 버전")} className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-md bg-selected px-4 py-3.5 break-keep">
      <div className="min-w-[min(240px,100%)] flex-1">
        <p className="font-bold text-text-strong">{t("{{version}} 버전이 릴리스되었습니다", { version: newer.version })}</p>
        <p className="mt-0.5 text-sm leading-[1.65]">
          {current} {t("업데이트해도 글과 사진은 바뀌지 않습니다.")}
        </p>
        {isFailed && (
          <p className="mt-0.5 text-sm leading-[1.65]">
            {t("달라진 내용을 불러오지 못했습니다.")}{" "}
            <a href={templateLinks.olderReleases} target="_blank" rel="noopener" className="text-link hover:underline">
              {t("GitHub에서 보기")}
            </a>
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:*:h-11 max-sm:*:min-w-fit max-sm:*:flex-1 max-sm:*:px-2 max-sm:*:text-sm">
        <button type="button" onClick={mute} className={buttonStyle("outline")}>
          {t("이 버전은 알리지 않기")}
        </button>
        <a href={UPDATE_PATH} className={buttonStyle()}>
          {t("업데이트")}
        </a>
      </div>
    </section>
  );
}

/** 바꾼 지 며칠이 지났으면 되돌리기를 보이지 않는다. 확인하지 못했을 때도 마찬가지다 */
function useCanGoBack(installed: string, token: string) {
  const [canGoBack, setCanGoBack] = useState(false);
  useEffect(() => {
    if (!token) return;
    createRemote(() => token)
      .applied()
      .then((applied) => setCanGoBack(applied?.to === installed && canRevert(applied)), () => {});
  }, [installed, token]);
  return canGoBack;
}
