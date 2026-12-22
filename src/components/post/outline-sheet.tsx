"use client";

import { useShell } from "@/components/editor/shell-context";
import { Sheet } from "@/components/ui/sheet";
import type { TocItem } from "@/lib/markdown/toc";
import { Toc } from "./toc";

export function OutlineSheet({ items }: { items: TocItem[] }) {
  const { panel, setPanel } = useShell();
  return (
    <Sheet side="bottom" title="목차" open={panel === "outline"} onOpenChange={(open) => setPanel(open ? "outline" : null)}>
      <div className="overflow-y-auto px-4 pt-5 pb-4">
        <div>
          {items.length > 0 ? (
            <Toc items={items} onNavigate={() => setPanel(null)} />
          ) : (
            <p className="py-6 text-center text-text-dim">이 글에는 목차가 없습니다.</p>
          )}
        </div>
      </div>
    </Sheet>
  );
}
