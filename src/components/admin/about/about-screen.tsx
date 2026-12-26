"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { PostCalendar } from "@/components/section/post-calendar";
import { ProfileContact, ProfileHeader } from "@/components/section/profile";
import { useAboutDocument } from "@/hooks/use-about-document";
import { useSaveFailed } from "@/hooks/use-drafts";
import { usePhotos } from "@/hooks/use-photos";
import { toSource } from "@/lib/admin/about";
import { ABOUT_ID, aboutStore, type AboutDraft } from "@/lib/admin/drafts";
import type { ManagedPost } from "@/lib/admin/posts";
import { toImageUrl } from "@/lib/admin/preview";
import type { Calendar } from "@/lib/archive/calendar";
import type { Account } from "../account-menu";
import { EditorFrame } from "../editor/editor-frame";
import { Writer } from "../editor/writer";
import { ProfilePane } from "./profile-pane";

type AboutScreenProps = {
  /** 저장소에 지금 있는 파일의 지문 */
  sha?: string;
  draft?: AboutDraft;
  postCount: number;
  posts: ManagedPost[];
  calendar: Calendar;
  token: string;
  account: Account;
  changeCount: number;
  editPath?: string;
  onExpire: () => void;
};

/** 정보 화면을 글처럼 쓴다. 이름과 링크처럼 다른 화면에도 나오는 것만 칸으로 나누어 적는다 */
export function AboutScreen({ sha, draft, postCount, posts, calendar, token, account, changeCount, editPath, onExpire }: AboutScreenProps) {
  const { t } = useTranslation();
  const { document, update, changed, failure, retry } = useAboutDocument({ sha, draft, token, onExpire });
  const saveFailed = useSaveFailed(aboutStore);
  const photos = usePhotos();
  return (
    <EditorFrame
      id={ABOUT_ID}
      account={account}
      screen="about"
      changeCount={changeCount}
      editPath={editPath}
      title={t("정보")}
      icon={<Icon name="info" size={14} />}
      body={document?.body}
      failureTitle={t("정보를 불러오지 못했습니다")}
      failure={failure}
      onRetry={retry}
      isChanged={changed}
      hasFailed={saveFailed}
    >
      {document && (
        <Writer
          posts={posts}
          id={ABOUT_ID}
          document={toSource(document)}
          startTab="write"
          isChanged={changed}
          hasFailed={saveFailed}
          onBody={(body) => update({ body })}
          onRetry={() => update({})}
          onExpire={onExpire}
          token={token}
          infoLabel={t("프로필")}
          info={({ writeBody }) => <ProfilePane document={document} token={token} onChange={update} onBody={writeBody} onExpire={onExpire} />}
          head={<ProfileHeader profile={document} avatar={document.avatar && (photos.get(document.avatar)?.url ?? toImageUrl(document.avatar))} postCount={postCount} />}
          foot={
            <div className="mt-9">
              <ProfileContact {...document} />
            </div>
          }
          calendar={<PostCalendar {...calendar} />}
        />
      )}
    </EditorFrame>
  );
}
