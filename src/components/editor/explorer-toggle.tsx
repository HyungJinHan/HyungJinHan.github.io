"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Tip } from "@/components/ui/tip";
import { useSetting } from "@/hooks/use-root-data";
import { cn } from "@/lib/utils";
import { SIDE_ITEM } from "./nav-style";

type ExplorerToggleProps = {
  /** 열려 있을 때의 모양 */
  openClass?: string;
  className?: string;
  /** 탐색기가 없는 화면에서 준다. 탐색기가 있는 화면으로 간다 */
  onLeave?: () => void;
};

export function ExplorerToggle({ openClass, className, onLeave }: ExplorerToggleProps) {
  const { t } = useTranslation();
  const [explorer, setExplorer] = useSetting("explorer", "open");
  const isOpen = !onLeave && explorer === "open";
  return (
    <Tip label={t("글 탐색기")}>
      <button
        type="button"
        aria-label={t("글 탐색기 열기/닫기")}
        aria-expanded={isOpen}
        onClick={() => {
          setExplorer(isOpen ? "closed" : "open");
          onLeave?.();
        }}
        className={cn(SIDE_ITEM, className, isOpen && openClass)}
      >
        <Icon name="files" size={22} />
      </button>
    </Tip>
  );
}
