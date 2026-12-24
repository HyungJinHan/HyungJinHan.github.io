"use client";

import { useState } from "react";
import { ABOUT_ID } from "@/lib/admin/drafts";
import { TokenRejectedError } from "@/lib/admin/github";
import { ABOUT_PREFIX, listPhotos, nextNumber } from "@/lib/admin/photos/library";
import type { Fit, PhotoSize } from "@/lib/admin/photos/fit";
import { fitPhoto, measurePhoto, PhotoError, preparePhoto, type PreparedPhoto } from "@/lib/admin/photos/prepare";
import { photoStore } from "@/lib/admin/photos/store";
import { t } from "@/lib/i18n";

type Options = { token: string; onExpire: () => void; /** 올렸을 때의 주소 */ onPhoto: (path: string) => void };

/** 모든 화면의 메뉴에 나오는 그림이라 작게 줄인다. 가장 크게 보이는 곳이 128px 이다 */
const AVATAR_WIDTH = 384;

type Chosen = PhotoSize & { file: File; url: string };

/** 프로필 사진 하나를 골라 원 안에 맞추고 이 브라우저에 저장한다 */
export function useProfilePhoto({ token, onExpire, onPhoto }: Options) {
  const [isPreparing, setIsPreparing] = useState(false);
  const [problem, setProblem] = useState("");

  const [chosen, setChosen] = useState<Chosen | null>(null);

  const attempt = async (work: () => Promise<void>) => {
    setIsPreparing(true);
    setProblem("");
    try {
      await work();
    } catch (error) {
      setProblem(error instanceof PhotoError ? error.message : t("사진을 저장하지 못했습니다. 브라우저의 저장 공간을 확인해 주세요."));
    } finally {
      setIsPreparing(false);
    }
  };

  const save = (prepare: () => Promise<PreparedPhoto>) =>
    attempt(async () => {
      const [{ blob, extension, detail }, saved] = await Promise.all([
        prepare(),
        // 읽지 못하면 이 브라우저에 있는 이름만 피한다. 올릴 때 다시 확인한다
        listPhotos(token).catch((error) => {
          if (error instanceof TokenRejectedError) onExpire();
          return [];
        }),
      ]);
      const path = `${ABOUT_PREFIX}${nextNumber(ABOUT_PREFIX, [...saved, ...photoStore.all().keys()])}.${extension}`;
      await photoStore.save([{ path, draft: ABOUT_ID, blob, detail, savedAt: Date.now() }]);
      onPhoto(path);
    });

  const close = () => {
    if (chosen) URL.revokeObjectURL(chosen.url);
    setChosen(null);
  };

  const pick = (file: File) =>
    // 자르면 첫 장면만 남는 GIF 는 그대로 쓴다
    file.type === "image/gif" ? save(() => preparePhoto(file, AVATAR_WIDTH)) : attempt(async () => setChosen({ ...(await measurePhoto(file)), file, url: URL.createObjectURL(file) }));

  const submit = (fit: Fit) => {
    if (!chosen) return;
    const { file } = chosen;
    close();
    save(() => fitPhoto(file, AVATAR_WIDTH, fit));
  };

  return { isPreparing, problem, chosen, pick, submit, close };
}
