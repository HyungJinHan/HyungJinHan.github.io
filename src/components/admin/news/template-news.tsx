"use client";

import dynamic from "next/dynamic";
import { createContext, useContext, useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { fetchLatest } from "@/lib/template/fetch";
import { findNewer, findNotice, readMemory, remember, type Memory, type Notice } from "@/lib/template/notice";
import type { VersionInfo } from "@/lib/template/versions";
import { NewsToast } from "./news-toast";
import type { News } from "./news-dialog";

// 새 소식의 내용은 창을 열 때 받는다
const NewsDialog = dynamic(() => import("./news-dialog").then(({ NewsDialog }) => NewsDialog));

type NewsContext = { installed: string; newer: VersionInfo | null; openNews: () => void; openNewer: () => void };

const Context = createContext<NewsContext | null>(null);

export function useTemplateNews() {
  const { t } = useTranslation();
  const news = useContext(Context);
  if (!news) throw new Error(t("TemplateNews 안에서만 쓸 수 있습니다"));
  return news;
}

/** 열어 둔 채 목록을 오갈 때 이보다 자주 묻지 않는다 */
const SHORTEST = 10 * 60_000;

type TemplateNewsProps = {
  installed: VersionInfo;
  token?: string;
  /** 지금 알려도 되는지. 글을 쓰는 중에는 알리지 않고 목록으로 돌아올 때까지 미룬다 */
  canNotify: boolean;
  children: ReactNode;
};

/** 글 관리를 열 때마다 템플릿의 새 버전을 확인하고, 버전마다 한 번만 알린다. 확인하지 못하면 아무것도 보이지 않는다 */
export function TemplateNews({ installed, token, canNotify, children }: TemplateNewsProps) {
  const [memory, setMemory] = useState<Memory>(readMemory);
  const [toast, setToast] = useState<Notice | null>(null);
  /** 닫을 때 내려가는 동안에도 내용이 남아 있도록, 닫아도 지우지 않는다. 열 때마다 id 가 달라 새로 그린다 */
  const [dialog, setDialog] = useState<{ id: number; news: News; isOpen: boolean } | null>(null);
  /** 메뉴에서 직접 연 것은 어느 화면에서나 보인다 */
  const [isAsked, setIsAsked] = useState(false);
  const newer = findNewer(installed.version, memory);
  const checkedAt = useRef(0);

  const save = (changes: Memory) => {
    remember(changes);
    setMemory(readMemory());
  };
  const show = (news: News) => setDialog((last) => ({ id: (last?.id ?? 0) + 1, news, isOpen: true }));
  const ask = (news: News) => {
    setIsAsked(true);
    show(news);
  };
  const close = () => {
    setIsAsked(false);
    setDialog((last) => last && { ...last, isOpen: false });
  };
  const announce = () => {
    const notice = findNotice(installed, readMemory());
    save({ seen: installed.version, ...(notice?.kind === "available" && { notified: notice.to.version }) });
    if (notice) (notice.shape === "dialog" ? show : setToast)(notice);
    return notice !== null;
  };
  const check = useEffectEvent(async () => {
    if (announce() || Date.now() - checkedAt.current < SHORTEST) return;
    checkedAt.current = Date.now();
    try {
      remember({ latest: await fetchLatest() });
      announce();
    } catch {
      // 연결이 끊겼으면 다음에 다시 확인한다
    }
  });
  useEffect(() => {
    if (!canNotify) return;
    const timer = setTimeout(check);
    return () => clearTimeout(timer);
  }, [canNotify]);

  const context: NewsContext = {
    installed: installed.version,
    newer,
    openNews: () => ask({ kind: "news", to: installed }),
    openNewer: () => newer && ask({ kind: "available", from: installed.version, to: newer }),
  };
  return (
    <Context value={context}>
      {children}
      {toast && canNotify && (
        <NewsToast
          notice={toast}
          onDetail={() => {
            setToast(null);
            show(toast);
          }}
          onClose={() => setToast(null)}
        />
      )}
      {dialog && (
        <NewsDialog
          key={dialog.id}
          news={dialog.news}
          open={dialog.isOpen && (isAsked || canNotify)}
          token={token}
          onMute={() => {
            save({ muted: dialog.news.to.version });
            close();
          }}
          onClose={close}
        />
      )}
    </Context>
  );
}
