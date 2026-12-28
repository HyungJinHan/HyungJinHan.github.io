"use client";

import { createContext, useContext, useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { fetchLatest } from "@/lib/template/fetch";
import { findNewer, findNotice, readMemory, remember, wasUpdated, type Memory, type Notice } from "@/lib/template/notice";
import { RELEASES_PATH } from "@/lib/admin/route";
import type { VersionInfo } from "@/lib/template/versions";
import { NewsToast } from "./news-toast";

type NewsContext = { installed: string; newer: VersionInfo | null; /** 지금 나온 새 버전을 더 알리지 않는다 */ mute: () => void };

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
  /** 지금 알려도 되는지. 글을 쓰는 중에는 알리지 않고 목록으로 돌아올 때까지 미룬다 */
  canNotify: boolean;
  /** 업데이트한 뒤 릴리스 노트를 열어도 되는지 */
  canOpenNotes: boolean;
  children: ReactNode;
};

/** 업데이트한 뒤 처음 열면 릴리스 노트를 연다. 글 관리를 열 때마다 템플릿의 새 버전을 확인하고, 버전마다 한 번만 알린다. 확인하지 못하면 아무것도 보이지 않는다 */
export function TemplateNews({ installed, canNotify, canOpenNotes, children }: TemplateNewsProps) {
  const [memory, setMemory] = useState<Memory>(readMemory);
  const [toast, setToast] = useState<Notice | null>(null);
  const newer = findNewer(installed.version, memory);
  const checkedAt = useRef(0);

  const save = (changes: Memory) => {
    remember(changes);
    setMemory(readMemory());
  };
  const announce = () => {
    const notice = findNotice(installed.version, readMemory());
    save({ seen: installed.version, ...(notice && { notified: notice.to.version }) });
    if (notice) setToast(notice);
    return notice !== null;
  };
  const check = useEffectEvent(async () => {
    if (wasUpdated(installed.version, readMemory())) {
      save({ seen: installed.version });
      location.hash = RELEASES_PATH;
      return;
    }
    if (!canNotify || announce() || Date.now() - checkedAt.current < SHORTEST) return;
    checkedAt.current = Date.now();
    try {
      remember({ latest: await fetchLatest() });
      announce();
    } catch {
      // 연결이 끊겼으면 다음에 다시 확인한다
    }
  });
  useEffect(() => {
    if (!canNotify && !canOpenNotes) return;
    const timer = setTimeout(check);
    return () => clearTimeout(timer);
  }, [canNotify, canOpenNotes]);

  const context: NewsContext = {
    installed: installed.version,
    newer,
    mute: () => save({ muted: newer?.version }),
  };
  return (
    <Context value={context}>
      {children}
      {toast && canNotify && <NewsToast notice={toast} onClose={() => setToast(null)} />}
    </Context>
  );
}
