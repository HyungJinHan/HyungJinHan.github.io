"use client";

import { useRef, useState, type RefObject } from "react";
import type { PhotoRequest } from "@/components/admin/editor/photo/types";
import type { LinkRequest } from "@/components/admin/editor/link-dialog";
import type { SkillRequest } from "@/components/admin/editor/skill-dialog";
import { insertBlock, insertSnippet, type Range } from "@/lib/admin/insert";
import { findLink, toLink, writeLink, type Link } from "@/lib/admin/link-text";
import { findImages, type FoundImage } from "@/lib/admin/photos/image-text";
import { fileName } from "@/lib/admin/photos/library";
import { readSkills } from "@/lib/skills";
import { usePhotos } from "./use-photos";

type Options = { field: RefObject<HTMLTextAreaElement | null>; body: string; isAbout?: boolean };

/** 사진, 기술 아이콘, 링크를 정하는 창. 고른 것을 본문에 넣는다 */
export function useInserts({ field, body, isAbout }: Options) {
  const photos = usePhotos();
  const [request, setRequest] = useState<PhotoRequest | null>(null);
  const [skills, setSkills] = useState<(SkillRequest & { image?: FoundImage }) | null>(null);
  const [link, setLink] = useState<(LinkRequest & { place: Range }) | null>(null);
  /** 창이 닫히며 초점을 옮긴 다음에 넣어야 커서가 넣은 자리에 있다 */
  const afterClose = useRef<(() => void) | null>(null);

  const close = () => {
    setRequest(null);
    setSkills(null);
    setLink(null);
  };

  return {
    request,
    skills,
    link,
    pickPhoto: (next: PhotoRequest) => {
      afterClose.current = () => field.current?.focus();
      setRequest(next);
    },
    pickCover: (files?: File[]) => setRequest({ for: "cover", files }),
    pickSkills: () => {
      afterClose.current = () => field.current?.focus();
      setSkills({ ids: [], isNew: true });
    },
    /** 커서가 링크 안에 있으면 그 링크를 고친다 */
    pickLink: (isPicking = false) => {
      if (!field.current) return;
      const { value, selectionStart: from, selectionEnd: to } = field.current;
      const found = findLink(value, { from, to });
      afterClose.current = () => field.current?.focus();
      setLink({ ...(found ? { ...found, found, place: found } : { ...toLink(value.slice(from, to)), place: { from, to } }), isPicking });
    },
    putLink: (written: Link) => {
      if (!link) return;
      const { found, place } = link;
      afterClose.current = () => field.current && insertSnippet(field.current, { before: writeLink(written, found), text: "", after: "" }, place);
      close();
    },
    /** 미리보기에서 누른 그림을 고친다 */
    editImage: (index: number, element: HTMLImageElement) => {
      const image = findImages(body)[index];
      if (!image) return;
      afterClose.current = null;
      const ids = isAbout && readSkills(image.raw.target);
      if (ids) return setSkills({ ids, isNew: false, image });
      const photo = [...photos.values()].find(({ url }) => url === element.src);
      const name = photo ? fileName(photo.path) : fileName(decodeURIComponent(new URL(element.src).pathname));
      setRequest({ for: "edit", image, name, src: element.src, detail: photo?.detail ?? `${element.naturalWidth}×${element.naturalHeight}` });
    },
    /** 고치던 것이 있으면 그 자리에, 없으면 커서 자리에 넣는다 */
    put: (text: string, image?: FoundImage) => {
      afterClose.current = () => {
        if (!field.current) return;
        if (image) insertSnippet(field.current, { before: text, text: "", after: "" }, image);
        else insertBlock(field.current, text);
      };
      close();
    },
    close,
    handleClosed: () => {
      afterClose.current?.();
      afterClose.current = null;
    },
  };
}
