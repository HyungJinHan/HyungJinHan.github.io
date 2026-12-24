"use client";

import { useState } from "react";
import { BLOG_ID } from "@/lib/admin/drafts";
import { TokenRejectedError } from "@/lib/admin/github";
import { ICON_PREFIX, listPhotos, nextNumber, SHARE_PREFIX } from "@/lib/admin/photos/library";
import { cropPhoto, PhotoError } from "@/lib/admin/photos/prepare";
import { photoStore } from "@/lib/admin/photos/store";
import { t } from "@/lib/i18n";
import { ICON_SIZE, SHARE_SIZE } from "@/lib/share-card";

const KINDS = {
  // 메신저가 두루 읽는 모양은 JPG 다
  share: { prefix: SHARE_PREFIX, type: "image/jpeg", ...SHARE_SIZE },
  icon: { prefix: ICON_PREFIX, type: "image/png", width: ICON_SIZE, height: ICON_SIZE },
};

type Options = { kind: keyof typeof KINDS; token: string; onExpire: () => void; /** 올렸을 때의 주소 */ onPicture: (path: string) => void };

/** 공유 그림이나 아이콘을 골라 크기에 맞게 자르고 이 브라우저에 저장한다 */
export function useBlogPicture({ kind, token, onExpire, onPicture }: Options) {
  const [isPreparing, setIsPreparing] = useState(false);
  const [problem, setProblem] = useState("");
  const { prefix, ...shape } = KINDS[kind];

  const pick = async (file: File) => {
    setIsPreparing(true);
    setProblem("");
    try {
      const [{ blob, extension, detail }, saved] = await Promise.all([
        cropPhoto(file, shape),
        // 읽지 못하면 이 브라우저에 있는 이름만 피한다. 올릴 때 다시 확인한다
        listPhotos(token).catch((error) => {
          if (error instanceof TokenRejectedError) onExpire();
          return [];
        }),
      ]);
      const path = `${prefix}${nextNumber(prefix, [...saved, ...photoStore.all().keys()])}.${extension}`;
      await photoStore.save([{ path, draft: BLOG_ID, blob, detail, savedAt: Date.now() }]);
      onPicture(path);
    } catch (error) {
      setProblem(error instanceof PhotoError ? error.message : t("사진을 저장하지 못했습니다. 브라우저의 저장 공간을 확인해 주세요."));
    } finally {
      setIsPreparing(false);
    }
  };

  return { isPreparing, problem, pick };
}
