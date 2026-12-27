"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useSetting } from "@/hooks/use-root-data";

/** 맨 윗줄 오른쪽의 왼쪽 칸 여닫기. 맥은 창 버튼이 왼쪽에 있어 끝에 붙는다 */
export function SidebarToggle() {
  const { t } = useTranslation();
  const [explorer, setExplorer] = useSetting("explorer", "open");
  const isOpen = explorer === "open";
  const label = isOpen ? t("왼쪽 칸 접기") : t("왼쪽 칸 펴기");
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setExplorer(isOpen ? "closed" : "open")}
      className="absolute right-[146px] flex size-7 items-center justify-center rounded text-text-dim transition-colors hover:bg-hover hover:text-text-strong mac:right-2.5"
    >
      <span className="relative">
        <Icon name="sidebar" size={17} />
        {/* 열려 있으면 그림의 왼쪽 칸을 채운다 */}
        <span className="absolute top-[3px] bottom-[3px] left-[2.5px] w-1 bg-current opacity-80 explorer-closed:hidden" />
      </span>
    </button>
  );
}
