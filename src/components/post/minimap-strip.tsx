import type { ReactNode } from "react";

/** 미니맵이 놓이는 자리. 그리기 전에도 비워 두어 글이 밀리지 않게 한다. 본문이 좁으면 두지 않는다 */
export const MinimapStrip = ({ children }: { children?: ReactNode }) => (
  <div aria-hidden="true" className="absolute inset-y-0 right-0 hidden w-minimap lg:@min-[700px]:block">
    <div className="sticky top-[calc(var(--spacing-title)+var(--spacing-tabs))] h-[calc(100dvh-var(--spacing-title)-var(--spacing-tabs)-var(--spacing-dock))]">
      {children}
    </div>
  </div>
);
