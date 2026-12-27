"use client";

import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Icon, MarkdownIcon } from "@/components/icons";
import { useSaveFailed } from "@/hooks/use-drafts";
import { usePostDocument } from "@/hooks/use-post-document";
import { titleOf, type PostDocument } from "@/lib/admin/document";
import { isStarter as isStarterId, type Draft } from "@/lib/admin/drafts";
import type { ManagedPost } from "@/lib/admin/posts";
import type { EditPart } from "@/lib/admin/route";
import { toRows, type Target } from "@/lib/admin/rows";
import type { Account } from "../account-menu";
import { EditorFrame } from "./editor-frame";
import { InfoPane } from "./info-pane";
import { PostSidebar } from "./post-sidebar";
import { Writer } from "./writer";

type EditScreenProps = {
  target: Target;
  /** 열면서 바로 갈 곳 */
  openPart?: EditPart;
  /** 열면서 본문에서 찾을 말 */
  find?: string;
  /** 새 글에 채워 넣을 틀의 내용 */
  start?: PostDocument;
  posts: ManagedPost[];
  drafts: Draft[];
  token: string;
  account: Account;
  changeCount: number;
  onNew: () => void;
  onExpire: () => void;
};

/** 글 하나를 쓴다 */
export function EditScreen({ target, openPart, find, start, posts, drafts, token, account, changeCount, onNew, onExpire }: EditScreenProps) {
  const { t } = useTranslation();
  const { document, update, changed, failure, retry } = usePostDocument({ target, start, token, onExpire });
  const saveFailed = useSaveFailed();
  // 지금 쓰는 글은 저장소에 있는 것만 센다. 고치는 중인 이름이 이미 있는 것처럼 나오지 않는다
  const used = useMemo(() => toRows(posts, drafts.filter(({ id }) => id !== target.id)), [posts, drafts, target.id]);
  const isStarter = isStarterId(target.id);
  const isPrivate = !isStarter && (document ? !document.published : target.post?.status === "private");
  return (
    <EditorFrame
      id={target.id}
      account={account}
      screen="edit"
      changeCount={changeCount}
      title={document ? titleOf(document, isStarter) : (target.post?.title ?? "")}
      icon={<MarkdownIcon size={11} />}
      badge={
        isPrivate && (
          <span role="img" aria-label={t("비공개")} title={t("비공개")} className="text-text-dim">
            <Icon name="lock" size={13} />
          </span>
        )
      }
      sidebar={<PostSidebar target={target} posts={posts} drafts={drafts} onNew={onNew} />}
      body={document?.body}
      failureTitle={isStarter ? t("틀을 불러오지 못했습니다") : undefined}
      failure={failure}
      onRetry={retry}
      isChanged={changed}
      hasFailed={saveFailed}
    >
      {document && (
        <Writer
          posts={posts}
          id={target.id}
          document={document}
          startTab={target.post || target.draft || start ? "write" : "info"}
          openPart={openPart}
          find={find}
          isChanged={changed}
          hasFailed={saveFailed}
          onBody={(body) => update({ body })}
          onCover={(image) => update({ image })}
          onRetry={() => update({})}
          onExpire={onExpire}
          token={token}
          infoLabel={isStarter ? t("틀 정보") : t("글 정보")}
          info={({ focusOn, pickCover }) => (
            <InfoPane
              document={document}
              used={used}
              focusOn={focusOn}
              isStarter={isStarter}
              isAddressFixed={target.post?.status === "published"}
              onChange={update}
              onCover={pickCover}
            />
          )}
          head={
            <>
              <h2 className="mb-1 text-2xl leading-[1.35] font-bold text-heading lg:text-[28px]">{titleOf(document, isStarter)}</h2>
              <p className="text-[15px] text-text-dim">{document.description}</p>
            </>
          }
        />
      )}
    </EditorFrame>
  );
}
