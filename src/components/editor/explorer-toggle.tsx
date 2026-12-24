"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Tip } from "@/components/ui/tip";
import { useSetting } from "@/hooks/use-root-data";
import { cn } from "@/lib/utils";
import { SIDE_ITEM } from "./nav-style";

/** openClass 는 열려 있을 때의 모양 */
export function ExplorerToggle({ openClass, className }: { openClass?: string; className?: string }) {
  const { t } = useTranslation();
  const [explorer, setExplorer] = useSetting("explorer", "open");
  const isOpen = explorer === "open";
  return (
    <Tip label={t("글 탐색기")}>
      <button
        type="button"
        aria-label={t("글 탐색기 열기/닫기")}
        aria-expanded={isOpen}
        onClick={() => setExplorer(isOpen ? "closed" : "open")}
        className={cn(SIDE_ITEM, className, isOpen && openClass)}
      >
        <Icon name="files" size={22} />
      </button>
    </Tip>
  );
}
