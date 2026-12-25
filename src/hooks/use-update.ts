"use client";

import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { ExplorerFolder } from "@/lib/posts/explorer-tree";
import { samePath } from "@/lib/posts/find";
import { originalPath } from "@/lib/posts/translation";
import { dismissedKeys, findUpdate, type LatestPost, type LatestVersion, type Update } from "@/lib/updates";

/** 탭을 자주 오가도 이보다 자주 묻지 않는다 */
const SHORTEST = 60_000;
/** 화면을 계속 보고 있을 때 묻는 간격 */
const INTERVAL = 10 * 60_000;

const listUrls = (folders: ExplorerFolder[]): string[] =>
  folders.flatMap(({ posts, folders: inner }) => [...posts.map(({ url }) => originalPath(url)), ...listUrls(inner)]);

/** 글 화면의 article 에 적어 둔 것을 읽는다 */
function readViewing(): LatestVersion | null {
  const { url, version } = document.querySelector<HTMLElement>("article[data-version]")?.dataset ?? {};
  return url && version ? { url, version, title: "" } : null;
}

/** 블로그를 열어 둔 사이에 올라온 새 글이나, 보고 있는 글을 고친 것 */
export function useUpdate(folders: ExplorerFolder[]) {
  const pathname = usePathname();
  const [update, setUpdate] = useState<Update | null>(null);
  const dismissed = useRef(new Set<string>());
  const checkedAt = useRef(0);

  const check = useEffectEvent(async () => {
    if (document.hidden || Date.now() - checkedAt.current < SHORTEST) return;
    checkedAt.current = Date.now();
    try {
      const response = await fetch("/latest.json", { cache: "no-store" });
      if (!response.ok) return;
      const latest: LatestPost[] = await response.json();
      const known = { urls: new Set(listUrls(folders)), viewing: readViewing(), dismissed: dismissed.current };
      setUpdate(findUpdate(latest, known));
    } catch {
      // 연결이 끊겼으면 다음에 다시 묻는다
    }
  });

  useEffect(() => {
    checkedAt.current = Date.now();
    const onChange = () => void check();
    const timer = setInterval(onChange, INTERVAL);
    document.addEventListener("visibilitychange", onChange);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onChange);
    };
  }, []);

  const dismiss = () => {
    if (!update) return;
    dismissedKeys(update).forEach((key) => dismissed.current.add(key));
    setUpdate(null);
  };
  return { update: update?.path && !samePath(update.path, pathname) ? null : update, dismiss };
}
