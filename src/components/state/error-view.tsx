"use client";

import { usePathname } from "next/navigation";
import { EditorPage } from "@/components/editor/editor-page";
import { useShell } from "@/components/editor/shell-context";
import { describePage } from "@/lib/posts/find";
import { ErrorMessage } from "./error-message";
import { PageIcon } from "./page-icon";

/** 글 하나를 그리다 멈춰도 메뉴와 탐색기는 그대로 쓸 수 있다 */
export function ErrorView({ error }: { error: unknown }) {
  const pathname = usePathname();
  const { folders } = useShell();
  const { kind, icon, title, crumbs } = describePage(pathname, folders);
  return (
    <EditorPage title={title} isHome={kind === "home"} icon={<PageIcon name={icon} />} crumbs={crumbs} homeTab={kind === "post"} centered hasProblem>
      <ErrorMessage error={error} />
    </EditorPage>
  );
}
