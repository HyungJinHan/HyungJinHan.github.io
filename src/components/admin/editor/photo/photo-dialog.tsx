"use client";

import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { EditorDialog } from "../editor-dialog";
import { PhotoPicker } from "./photo-picker";
import type { PhotoRequest } from "./types";

const TITLES: Record<PhotoRequest["for"], string> = { body: "이미지 · 영상 넣기", cover: "대표 이미지", edit: "이미지 꾸미기" };

type PhotoDialogProps = Omit<ComponentProps<typeof PhotoPicker>, "request"> & { request: PhotoRequest | null; onClosed: () => void };

export const PhotoDialog = ({ request, onClosed, ...props }: PhotoDialogProps) => {
  const { t } = useTranslation();
  return (
    <EditorDialog open={request !== null} title={request ? t(TITLES[request.for]) : ""} onClose={props.onClose} onClosed={onClosed}>
      {request && <PhotoPicker request={request} {...props} />}
    </EditorDialog>
  );
};
