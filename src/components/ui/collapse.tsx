import type { ReactNode } from "react";

/** 높이를 부드럽게 여닫는다. 닫혀 있어도 안의 링크는 HTML 에 남아 검색 로봇이 따라갈 수 있다 */
export function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div data-open={open} className="collapse-panel">
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
