"use client";

import { useState } from "react";
import { ABOUT_ID } from "@/lib/admin/drafts";
import { TokenRejectedError } from "@/lib/admin/github";
import { ABOUT_PREFIX, listPhotos, nextNumber } from "@/lib/admin/photos/library";
import { PhotoError, preparePhoto } from "@/lib/admin/photos/prepare";
import { photoStore } from "@/lib/admin/photos/store";

type Options = { token: string; onExpire: () => void; /** 올렸을 때의 주소 */ onPhoto: (path: string) => void };

/** 모든 화면의 메뉴에 나오는 그림이라 작게 줄인다. 가장 크게 보이는 곳이 128px 이다 */
const AVATAR_WIDTH = 384;

/** 프로필 사진 하나를 골라 이 브라우저에 저장한다 */
export function useProfilePhoto({ token, onExpire, onPhoto }: Options) {
  const [isPreparing, setIsPreparing] = useState(false);
  const [problem, setProblem] = useState("");

  const pick = async (file: File) => {
    setIsPreparing(true);
    setProblem("");
    try {
      const [{ blob, extension, detail }, saved] = await Promise.all([
        preparePhoto(file, AVATAR_WIDTH),
        // 읽지 못하면 이 브라우저에 있는 이름만 피한다. 발행할 때 다시 확인한다
        listPhotos(token).catch((error) => {
          if (error instanceof TokenRejectedError) onExpire();
          return [];
        }),
      ]);
      const path = `${ABOUT_PREFIX}${nextNumber(ABOUT_PREFIX, [...saved, ...photoStore.all().keys()])}.${extension}`;
      await photoStore.save([{ path, draft: ABOUT_ID, blob, detail, savedAt: Date.now() }]);
      onPhoto(path);
    } catch (error) {
      setProblem(error instanceof PhotoError ? error.message : "사진을 저장하지 못했습니다. 브라우저의 저장 공간을 확인해 주세요.");
    } finally {
      setIsPreparing(false);
    }
  };

  return { isPreparing, problem, pick };
}
