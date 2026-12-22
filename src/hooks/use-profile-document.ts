"use client";

import { useDocument } from "./use-document";
import { PROFILE_ID, profileStore, type ProfileDraft } from "@/lib/admin/drafts";
import { parseProfile, PROFILE_FILE, type Profile } from "@/lib/profile";

type Options = { sha?: string; draft?: ProfileDraft; token: string; onExpire: () => void };

const isSame = (a: Profile, b: Profile) => JSON.stringify(a) === JSON.stringify(b);

/** 고치는 정보 화면 */
export function useProfileDocument({ sha, draft, token, onExpire }: Options) {
  const profile = useDocument({ id: PROFILE_ID, sha, draft, store: profileStore, parse: parseProfile, isSame, token, onExpire });
  // 정보 화면을 데이터 파일로 바꾸기 전의 저장소
  return sha ? profile : { ...profile, document: undefined, failure: `저장소에 정보 파일이 없습니다. ${PROFILE_FILE}`, retry: () => location.reload() };
}
