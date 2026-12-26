"use client";

import { localizeReleases } from "@/lib/template/versions";
import { Dialog } from "radix-ui";
import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { ReleaseSections, ReleaseVersion } from "@/components/template/release-sections";
import { BottomPanel, PromptLine } from "@/components/ui/bottom-panel";
import { buttonStyle } from "@/components/ui/button";
import { Bone } from "@/components/state/bone";
import { templateLinks } from "@/config/template";
import { useIsDesktop } from "@/hooks/use-media";
import { RECENT_COUNT, RELEASES, type Release } from "@/lib/releases";
import { fetchReleases } from "@/lib/template/fetch";
import type { Notice } from "@/lib/template/notice";
import { releasesBetween, particleOf, type VersionInfo } from "@/lib/template/versions";
import { UPDATE_PATH } from "@/lib/admin/route";
import { createRemote } from "@/lib/update/remote";
import { canRevert } from "@/lib/update/revert";
import { cn } from "@/lib/utils";

/** news 는 도움말 메뉴에서 열었을 때 */
export type News = Pick<Notice, "kind" | "from" | "to"> | { kind: "news"; from?: undefined; to: VersionInfo };

type NewsDialogProps = { news: News; open: boolean; token?: string; onMute: () => void; onClose: () => void };

/** 아직 가져오지 않은 버전의 내용은 설명 사이트에서 받고, 쓰고 있는 버전까지는 이 블로그에 있는 것을 보인다 */
function useReleases({ kind, from = "0.0.0", to }: News) {
  const isNewer = kind === "available";
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const [state, setState] = useState<Release[] | "loading" | "failed">(isNewer ? "loading" : () => localizeReleases(RELEASES, t));
  useEffect(() => {
    if (!isNewer) return;
    fetchReleases(language).then(setState, () => setState("failed"));
  }, [isNewer, language]);
  if (typeof state === "string") return state;
  const releases = releasesBetween(state, from, to.version);
  return releases.length > 0 ? releases : "failed";
}

/** 바꾼 지 며칠이 지났으면 되돌리기를 보이지 않는다. 확인하지 못했을 때도 마찬가지다 */
function useCanGoBack({ kind, to: { version } }: News, token?: string) {
  const [canGoBack, setCanGoBack] = useState(false);
  useEffect(() => {
    if (kind !== "updated" || !token) return;
    createRemote(() => token)
      .applied()
      .then((applied) => setCanGoBack(applied?.to === version && canRevert(applied)), () => {});
  }, [kind, version, token]);
  return canGoBack;
}

/** PC 는 가운데 창, 휴대폰은 목차나 설정과 같은 아래 창 */
export function NewsDialog({ news, open, token, onMute, onClose }: NewsDialogProps) {
  const isNewer = news.kind === "available";
  const canGoBack = useCanGoBack(news, token);
  const Frame = useIsDesktop() ? NewsWindow : NewsPanel;
  return (
    <Frame isNewer={isNewer} canGoBack={canGoBack} open={open} onMute={onMute} onClose={onClose}>
      <Lead news={news} />
      <ReleaseList news={news} />
    </Frame>
  );
}

type FrameProps = Pick<NewsDialogProps, "open" | "onMute" | "onClose"> & { isNewer: boolean; canGoBack: boolean; children: ReactNode };

function NewsPanel({ isNewer, canGoBack, open, onMute, onClose, children }: FrameProps) {
  const { t } = useTranslation();
  const label = isNewer ? t("새 버전") : t("새 소식");
  const action = "h-11 min-w-fit flex-1 px-2 text-sm";
  return (
    <BottomPanel
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={label}
      height={480}
      closeBelow={200}
      tabs={[
        {
          label,
          content: (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-5 break-keep">
                <PromptLine command={isNewer ? "update" : "releases"} />
                <div className="mt-2">{children}</div>
              </div>
              {(isNewer || canGoBack) && (
                <div className="flex shrink-0 gap-2 border-t px-4 py-2.5">
                  {isNewer && (
                    <button type="button" onClick={onMute} className={cn(buttonStyle("outline"), action)}>
                      {t("이 버전은 알리지 않기")}
                    </button>
                  )}
                  <a href={UPDATE_PATH} onClick={onClose} className={cn(buttonStyle(isNewer ? undefined : "outline"), action)}>
                    {isNewer ? t("업데이트") : t("되돌리기")}
                  </a>
                </div>
              )}
            </>
          ),
        },
      ]}
    />
  );
}

function NewsWindow({ isNewer, canGoBack, open, onMute, onClose, children }: FrameProps) {
  const { t } = useTranslation();
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5 data-[state=open]:animate-fade-in">
          <Dialog.Content
            aria-describedby={undefined}
            // 첫 단추인 닫기가 골라진 채로 열리지 않게 한다
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              (event.currentTarget as HTMLElement).focus();
            }}
            className="flex max-h-[min(700px,100%)] w-[600px] flex-col rounded-lg border border-field-line bg-widget text-text shadow-[0_8px_28px_rgb(0_0_0/.4)] outline-none data-[state=open]:animate-pop-in"
          >
            <div className="flex h-14 shrink-0 items-center border-b pr-3 pl-6">
              <Dialog.Title className="flex-1 text-lg font-bold text-text-strong">{isNewer ? t("새 버전이 나왔습니다") : t("새 소식")}</Dialog.Title>
              <Dialog.Close aria-label={t("닫기")} className="flex size-8 items-center justify-center text-text-dim transition-colors hover:text-text-strong">
                <Icon name="close" size={18} />
              </Dialog.Close>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-[18px] pb-[22px] break-keep">{children}</div>
            <div className="flex shrink-0 justify-end gap-2 border-t px-6 py-3.5">
              {isNewer ? (
                <>
                  <button type="button" onClick={onMute} className={buttonStyle("outline")}>
                    {t("이 버전은 알리지 않기")}
                  </button>
                  <a href={UPDATE_PATH} onClick={onClose} className={buttonStyle()}>
                    {t("업데이트")}
                  </a>
                </>
              ) : (
                <>
                  {canGoBack && (
                    <a href={UPDATE_PATH} onClick={onClose} className={buttonStyle("outline")}>
                      {t("되돌리기")}
                    </a>
                  )}
                  <Dialog.Close className={buttonStyle()}>{t("확인")}</Dialog.Close>
                </>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Lead({ news: { kind, from, to } }: { news: News }) {
  const { t } = useTranslation();
  if (kind === "news") return <p className="mb-4 text-[15px]">{t("쓰고 있는 버전은 {{version}}입니다.", { version: to.version })}</p>;
  if (kind === "updated") {
    return <p className="mb-4 text-[15px]">{t("템플릿을 {{version}}{{particle}} 바꿨습니다. 달라진 것을 알려 드립니다.", { version: to.version, particle: particleOf(to.version, "로") })}</p>;
  }
  return (
    <>
      <p className="mb-[18px] flex items-center gap-3 font-mono text-lg font-bold text-text-dim">
        {from}
        <Icon name="arrow" size={16} />
        <span className="text-syntax-number">{to.version}</span>
      </p>
      <p className="mb-5 rounded-md bg-selected px-3.5 py-3 text-sm leading-[1.65]">
        <b className="text-text-strong">{t("글과 사진은 바뀌지 않습니다.")}</b> {t("«업데이트»를 누르면 바뀔 내용을 먼저 보여 드립니다. 급하지 않으면 그대로 써도 됩니다.")}
      </p>
    </>
  );
}

function ReleaseList({ news }: { news: News }) {
  const { t } = useTranslation();
  const releases = useReleases(news);
  if (releases === "loading") {
    return (
      <div role="status" aria-label={t("불러오는 중")} className="space-y-3">
        {[30, 50, 90, 80].map((width) => (
          <Bone key={width} className="h-4" width={width} />
        ))}
      </div>
    );
  }
  const isFailed = releases === "failed";
  return (
    <>
      {isFailed && <p className="text-[15px]">{t("달라진 내용을 불러오지 못했습니다.")}</p>}
      {!isFailed &&
        releases.slice(0, RECENT_COUNT).map((release) => (
          <section key={release.version} className="mt-[22px] border-t pt-5 first-of-type:mt-0 first-of-type:border-t-0 first-of-type:pt-0">
            <ReleaseVersion release={release} />
            <h3 className="mt-1 text-lg font-bold text-heading">{release.title}</h3>
            <ReleaseSections release={release} />
          </section>
        ))}
      {(isFailed || releases.length >= RECENT_COUNT) && (
        <a href={templateLinks.olderReleases} target="_blank" rel="noopener" className="mt-3 flex min-h-11 items-center gap-2 text-[15px] text-link hover:underline">
          {isFailed ? t("GitHub에서 보기") : t("이전 버전은 GitHub에서 보기")}
          <Icon name="external" size={15} />
        </a>
      )}
    </>
  );
}
