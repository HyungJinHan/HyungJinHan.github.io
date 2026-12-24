"use client";

import { useEffect, useState, type ReactNode } from "react";
import { withBase } from "@/config/base-path";
import { useLoading } from "@/hooks/use-navigation";
import { PageSkeleton } from "./page-skeleton";
import { SlowNotice } from "./slow-notice";

/** 누른 화면이 늦게 오면 그동안 보던 화면 대신 스켈레톤을 보인다. 정적 배포에서는 loading.js 를 쓸 수 없다 */
export function LoadingArea({ children }: { children: ReactNode }) {
  const { path, slow } = useLoading();
  const [used, setUsed] = useState(false);
  if (path && !used) setUsed(true);

  useEffect(() => {
    if (path) window.scrollTo(0, 0);
  }, [path]);

  return (
    <>
      {path && <PageSkeleton path={path} />}
      {path && slow && <SlowNotice onRetry={() => location.assign(withBase(path))} />}
      {/* 처음 연 화면은 바로 보이고, 스켈레톤 다음에 온 화면만 부드럽게 나타난다 */}
      <div hidden={path !== null} className={used ? "animate-fade-in" : undefined}>
        {children}
      </div>
    </>
  );
}
