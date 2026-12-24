"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useLibrary } from "@/hooks/use-library";
import { usePhotos } from "@/hooks/use-photos";
import { fileName, groupPhotos, thumbnailPath } from "@/lib/admin/photos/library";
import { toPhotoSrc } from "@/lib/admin/preview";
import type { Written } from "./types";
import { FIELD } from "../field";
import { cn } from "@/lib/utils";

type LibraryPaneProps = {
  document: Written;
  token: string;
  chosen: string[];
  onChoose: (path: string) => void;
  onExpire: () => void;
};

export function LibraryPane({ document, token, chosen, onChoose, onExpire }: LibraryPaneProps) {
  const { t } = useTranslation();
  const { paths, failed, retry } = useLibrary(token, onExpire);
  const photos = usePhotos();
  const [query, setQuery] = useState("");
  const { body, imagePath, image } = document;
  const groups = useMemo(() => {
    const used = `${body.replace(/\{\{\s*page\.image-path\s*\}\}/g, imagePath)}\n${image?.path ?? ""}`;
    return groupPhotos([...new Set([...photos.keys(), ...(paths ?? [])])], used, query);
  }, [body, imagePath, image, photos, paths, query]);

  return (
    <>
      <div className="shrink-0 px-4 pt-4 lg:px-5 lg:pt-5">
        <input
          type="search"
          aria-label={t("사진 찾기")}
          placeholder={t("파일 이름이나 폴더 이름으로 찾기")}
          autoCapitalize="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={cn(FIELD, "h-11 lg:h-8")}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 lg:min-h-[380px] lg:px-5">
        {failed && (
          <p role="alert" className="pt-4 text-sm text-text-dim">
            {t("저장소의 사진을 불러오지 못했습니다.")}{" "}
            <button type="button" onClick={retry} className="text-link hover:underline">
              {t("다시 시도")}
            </button>
          </p>
        )}
        {!paths && !failed && (
          <p role="status" className="py-12 text-center text-sm text-text-dim">
            {t("사진을 불러오는 중")}
          </p>
        )}
        {paths && !groups.length && <p className="py-12 text-center text-sm text-text-dim">{t("찾는 사진이 없습니다.")}</p>}
        {(paths || failed) &&
          groups.map(({ label, paths: items }) => (
            <section key={label} aria-label={label}>
              <h3 className="pt-4 pb-2 text-[13px] font-bold text-text-strong">{label}</h3>
              <div className="grid grid-cols-3 gap-3 lg:grid-cols-4">
                {items.map((path) => (
                  <Thumbnail key={path} path={path} local={photos.get(path)?.url} chosen={chosen.includes(path)} onChoose={onChoose} />
                ))}
              </div>
            </section>
          ))}
      </div>
    </>
  );
}

type ThumbnailProps = { path: string; local?: string; chosen: boolean; onChoose: (path: string) => void };

function Thumbnail({ path, local, chosen, onChoose }: ThumbnailProps) {
  const [noCopy, setNoCopy] = useState(false);
  return (
    <button type="button" aria-pressed={chosen} title={path} onClick={() => onChoose(path)} className="group relative min-w-0 text-left outline-none">
      <img
        src={local ?? toPhotoSrc(noCopy ? path : thumbnailPath(path))}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setNoCopy(true)}
        className="h-[88px] w-full rounded-md border bg-white object-contain p-1 group-focus-visible:border-accent group-aria-pressed:outline-2 group-aria-pressed:outline-offset-1 group-aria-pressed:outline-accent"
      />
      <span className="absolute top-1.5 right-1.5 hidden size-[22px] items-center justify-center rounded-full bg-primary text-white group-aria-pressed:flex">
        <Icon name="check" size={14} />
      </span>
      <span className="mt-[5px] block truncate text-xs text-text-dim">{fileName(path)}</span>
    </button>
  );
}
