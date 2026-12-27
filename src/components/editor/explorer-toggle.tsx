"use client";

import { useTranslation } from "react-i18next";
import { useSetting } from "@/hooks/use-root-data";
import { SideButton } from "./side-menu";

/** 글 관리의 글 탐색기 버튼. 접혀 있으면 펴고, 다시 눌러도 접지 않는다 */
export function ExplorerToggle({ onLeave }: { /** 탐색기가 없는 화면에서 준다. 탐색기가 있는 화면으로 간다 */ onLeave?: () => void }) {
  const { t } = useTranslation();
  const [explorer, setExplorer] = useSetting("explorer", "open");
  const isOpen = !onLeave && explorer === "open";
  const open = () => {
    setExplorer("open");
    onLeave?.();
  };
  return <SideButton icon="files" label={t("글 탐색기")} isOpen={isOpen} onClick={open} className={isOpen ? "text-text-strong" : undefined} />;
}
