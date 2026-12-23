"use client";

import { useShell } from "@/components/editor/shell-context";
import { BottomPanel, PromptLine } from "@/components/ui/bottom-panel";
import type { TocItem } from "@/lib/markdown/toc";
import { Toc } from "./toc";

/** 휴대폰의 글 화면에서 아래 메뉴의 «목차» */
export function OutlineSheet({ items }: { items: TocItem[] }) {
  const { panel, setPanel } = useShell();
  const content = (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-3.5">
      <PromptLine command="toc" />
      {items.length > 0 ? <Toc items={items} onNavigate={() => setPanel(null)} /> : <p className="text-text-dim">이 글에는 목차가 없습니다.</p>}
    </div>
  );
  return (
    <BottomPanel
      title="목차"
      height={360}
      closeBelow={140}
      open={panel === "outline"}
      onOpenChange={(open) => setPanel(open ? "outline" : null)}
      tabs={[{ label: "목차", content }]}
    />
  );
}
