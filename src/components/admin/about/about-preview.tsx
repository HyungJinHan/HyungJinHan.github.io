"use client";

import { ProfileContact, ProfileHeader, ProfileTabs } from "@/components/section/profile";
import { usePhotos } from "@/hooks/use-photos";
import { usePreview } from "@/hooks/use-preview";
import { toImageUrl } from "@/lib/admin/preview";
import type { Profile } from "@/lib/profile";

/** 블로그의 정보 화면과 같은 것으로 그린다 */
export function AboutPreview({ profile, postCount }: { profile: Profile; postCount: number }) {
  const photos = usePhotos();
  const preview = usePreview({ body: profile.intro.content.join("\n"), imagePath: "", math: false, mermaid: false });
  const toUrl = (path: string) => photos.get(path)?.url ?? toImageUrl(path);
  const { image } = profile;
  return (
    <div className="break-keep">
      <ProfileHeader profile={profile} avatar={toUrl(profile.avatar)} postCount={postCount} />
      <ProfileTabs
        profile={profile}
        cover={
          image && (
            <p>
              <img src={toUrl(image.path)} alt={image.alt} />
            </p>
          )
        }
        intro={preview?.html ?? ""}
      >
        {preview?.error && (
          <p role="alert" className="mt-4 rounded-md border border-hash/50 px-3.5 py-2.5 text-sm text-hash">
            {preview.error}
          </p>
        )}
        <p className="mt-7 rounded-md border border-dashed border-field-line p-4 text-sm leading-relaxed text-text-dim">
          글 기록, 글 수, 많이 쓴 카테고리는 글을 보고 자동으로 채워집니다.
        </p>
      </ProfileTabs>
      <div className="mt-7">
        <ProfileContact links={profile.links} />
      </div>
    </div>
  );
}
