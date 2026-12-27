import { useTranslation } from "react-i18next";
import { ExplorerFrame, ExplorerTool } from "@/components/editor/explorer-frame";
import { TREE_ROW } from "@/components/editor/folder-tree";
import { FolderIcon, Icon } from "@/components/icons";
import { SIDEBAR, SidebarHead } from "./sidebar-head";

const WIDTHS = [64, 118, 96, 58, 84, 72, 46];
const wait = () => {};

/** 글을 받아 오는 동안의 왼쪽 칸. 받은 뒤와 같은 자리에 같은 모양으로 둔다 */
export const PostSidebarSkeleton = () => {
  const { t } = useTranslation();
  return (
    <ExplorerFrame inert className={SIDEBAR} tools={<ExplorerTool icon="plus" label={t("새 글 쓰기")} onClick={wait} />} onCloseAll={wait} head={<SidebarHead />}>
      {WIDTHS.map((width) => (
        <div key={width} className={TREE_ROW} style={{ paddingLeft: 16 }}>
          <Icon name="chevron" size={12} className="shrink-0 text-text-dim" />
          <FolderIcon />
          <div className="skeleton h-2.5" style={{ width }} />
        </div>
      ))}
    </ExplorerFrame>
  );
};
