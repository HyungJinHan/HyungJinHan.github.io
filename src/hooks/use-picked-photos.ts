"use client";

import { useEffect, useRef, useState } from "react";
import type { PhotoRequest, PickedPhoto } from "@/components/admin/editor/photo/types";
import { TokenRejectedError } from "@/lib/admin/github";
import { PLAIN, type ImageStyle } from "@/lib/admin/photos/image-text";
import { fileName, listPhotos, nextNumber, photoPrefix } from "@/lib/admin/photos/library";
import { PhotoError, preparePhoto } from "@/lib/admin/photos/prepare";
import { photoStore } from "@/lib/admin/photos/store";
import { toPhotoSrc } from "@/lib/admin/preview";
import { t } from "@/lib/i18n";

export type PhotoProblem = { id: string; name: string; message: string };

type Options = { request: PhotoRequest; id: string; slug: string; token: string; onExpire: () => void };

const fromRequest = (request: PhotoRequest): PickedPhoto[] =>
  request.for === "edit" ? [{ path: request.src, name: request.name, src: request.src, detail: request.detail, style: request.image.style }] : [];

/** 사진 창에서 고른 사진들. 새로 올리는 사진은 다듬어 두었다가 «넣기»를 누를 때 저장한다 */
export function usePickedPhotos({ request, id, slug, token, onExpire }: Options) {
  const [photos, setPhotos] = useState(() => fromRequest(request));
  const [problems, setProblems] = useState<PhotoProblem[]>([]);
  const [waiting, setWaiting] = useState(0);
  const urls = useRef<string[]>([]);
  const taken = useRef<Set<string>>(null);
  /** 번호가 겹치지 않게 한 장씩 차례로 다듬는다 */
  const queue = useRef(Promise.resolve());
  const closed = useRef(false);
  const isCover = request.for === "cover";

  const add = (photo: PickedPhoto) =>
    setPhotos((list) => (isCover ? [photo] : list.some(({ path }) => path === photo.path) ? list : [...list, photo]));

  /** 저장소에 이미 있는 이름. 읽지 못하면 이 브라우저에 있는 것만 피한다. 올릴 때 다시 확인한다 */
  const findTaken = async () => {
    if (!taken.current) {
      const paths = await listPhotos(token).catch((error) => {
        if (error instanceof TokenRejectedError) onExpire();
        return [];
      });
      taken.current = new Set([...paths, ...photoStore.all().keys()]);
    }
    return taken.current;
  };

  const prepare = async (file: File) => {
    try {
      const [prepared, used] = await Promise.all([preparePhoto(file), findTaken()]);
      if (closed.current) return;
      const prefix = photoPrefix(slug, id);
      const path = `${prefix}${nextNumber(prefix, used)}.${prepared.extension}`;
      used.add(path);
      const src = URL.createObjectURL(prepared.blob);
      urls.current.push(src);
      add({ path, name: fileName(path), src, detail: prepared.detail, style: PLAIN, prepared });
    } catch (error) {
      const message = error instanceof PhotoError ? error.message : t("사진을 준비하지 못했습니다. 다시 골라 주세요.");
      setProblems((list) => [...list, { id: crypto.randomUUID(), name: file.name, message }]);
    } finally {
      setWaiting((count) => count - 1);
    }
  };

  const addFiles = (files: File[]) => {
    setWaiting((count) => count + files.length);
    for (const file of files) queue.current = queue.current.then(() => prepare(file));
  };

  const addPaths = (paths: string[]) => {
    for (const path of paths) {
      const local = photoStore.all().get(path);
      add({ path, name: fileName(path), src: local?.url ?? toPhotoSrc(path), detail: local?.detail ?? t("이미 올린 사진"), style: PLAIN });
    }
  };

  const started = useRef(false);
  useEffect(() => {
    closed.current = false;
    if (!started.current && request.for !== "edit" && request.files) addFiles(request.files);
    started.current = true;
    const made = urls.current;
    return () => {
      closed.current = true;
      made.forEach((url) => URL.revokeObjectURL(url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 창을 열 때 가져온 파일은 한 번만 넣는다
  }, []);

  return {
    photos,
    problems,
    isPreparing: waiting > 0,
    addFiles,
    addPaths,
    change: (path: string, change: Partial<ImageStyle>) =>
      setPhotos((list) => list.map((photo) => (photo.path === path ? { ...photo, style: { ...photo.style, ...change } } : photo))),
    remove: (path: string) => setPhotos((list) => list.filter((photo) => photo.path !== path)),
    dismiss: (problem: string) => setProblems((list) => list.filter((item) => item.id !== problem)),
  };
}
