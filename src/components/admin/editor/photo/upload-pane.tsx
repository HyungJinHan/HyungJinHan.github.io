"use client";

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Icon, type IconName } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { FileDrop } from "../file-drop";
import { ACCEPT } from "@/lib/admin/photos/prepare";

const NOTES: { icon: IconName; text: string }[] = [
  { icon: "image", text: "PNG · JPG · WebP · GIF, 한 장에 10MB까지" },
  { icon: "lock", text: "저장소가 공개라 사진에 담긴 촬영 위치는 지우고, 너비 1600px보다 큰 사진은 줄입니다. 움직이는 GIF는 그대로 둡니다." },
  { icon: "branch", text: "사진은 글을 업로드할 때 함께 GitHub에 올라갑니다. 그 전에는 이 브라우저에만 있습니다." },
];

export function UploadPane({ multiple, onFiles }: { multiple: boolean; onFiles: (files: File[]) => void }) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const receive = (files: File[]) => onFiles(multiple ? files : files.slice(0, 1));

  useEffect(() => {
    const paste = (event: ClipboardEvent) => {
      const files = [...(event.clipboardData?.files ?? [])];
      if (!files.length) return;
      event.preventDefault();
      receive(files);
    };
    document.addEventListener("paste", paste);
    return () => document.removeEventListener("paste", paste);
  });

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4 lg:p-5">
      <FileDrop onFiles={receive}>
        {(isOver) => (
          <div
            data-over={isOver || undefined}
            className="flex h-[250px] flex-col items-center justify-center gap-3.5 rounded-lg border border-dashed border-field-line text-text-dim transition-colors data-over:border-accent data-over:bg-accent/12 lg:h-[220px]"
          >
            <Icon name="image" size={34} />
            <span className="hidden text-[15px] text-text lg:block">{t("사진을 끌어다 놓거나 붙여넣으세요")}</span>
            <button type="button" onClick={() => input.current?.click()} className={buttonStyle()}>
              <Icon name="upload" size={15} />
              <span className="lg:hidden">{t("사진 고르기")}</span>
              <span className="hidden lg:inline">{t("파일 고르기")}</span>
            </button>
          </div>
        )}
      </FileDrop>
      <input
        ref={input}
        type="file"
        hidden
        accept={ACCEPT}
        multiple={multiple}
        onChange={(event) => {
          receive([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
      <ul className="mt-4 space-y-2 text-sm leading-normal text-text-dim lg:text-[13px]">
        {NOTES.map(({ icon, text }) => (
          <li key={icon} className="flex gap-2.5">
            <Icon name={icon} size={15} className="mt-0.5 shrink-0" />
            {t(text)}
          </li>
        ))}
      </ul>
    </div>
  );
}
