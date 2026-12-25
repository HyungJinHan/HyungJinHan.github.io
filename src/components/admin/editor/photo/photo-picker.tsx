"use client";

import { Tabs } from "radix-ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { TabTrigger } from "@/components/ui/tab-trigger";
import { usePickedPhotos } from "@/hooks/use-picked-photos";
import type { PostDocument } from "@/lib/admin/document";
import { createImage, rewriteImage } from "@/lib/admin/photos/image-text";
import { photoStore } from "@/lib/admin/photos/store";
import { createVideo, readYoutubeId } from "@/lib/admin/photos/youtube";
import { cn } from "@/lib/utils";
import { LibraryPane } from "./library-pane";
import { PhotoForm } from "./photo-form";
import type { PhotoRequest, Written } from "./types";
import { UploadPane } from "./upload-pane";
import { YoutubePane } from "./youtube-pane";

const PANE = "flex min-h-0 flex-1 flex-col outline-none data-[state=inactive]:hidden";

type PhotoPickerProps = {
  request: PhotoRequest;
  /** 사진을 넣는 글 */
  id: string;
  document: Written;
  token: string;
  /** 본문에 넣을 글 */
  onInsert: (text: string) => void;
  onCover: (image: NonNullable<PostDocument["image"]>) => void;
  onClose: () => void;
  onExpire: () => void;
};

/** 고르기 → 설명과 크기 정하기 → 넣기 */
export function PhotoPicker({ request, id, document, token, onInsert, onCover, onClose, onExpire }: PhotoPickerProps) {
  const { t } = useTranslation();
  const isBody = request.for === "body";
  const { photos, problems, isPreparing, addFiles, addPaths, change, remove, dismiss } = usePickedPhotos({ request, id, slug: document.slug ?? "", token, onExpire });
  const [step, setStep] = useState<"pick" | "set">(request.for === "edit" || request.files ? "set" : "pick");
  const [tab, setTab] = useState("upload");
  const [chosen, setChosen] = useState<string[]>([]);
  const [address, setAddress] = useState("");
  const [failure, setFailure] = useState("");
  const video = readYoutubeId(address);

  const receive = (files: File[]) => {
    if (!files.length) return;
    addFiles(files);
    setStep("set");
  };
  const choose = (path: string) => {
    if (!isBody) return setChosen([path]);
    setChosen(chosen.includes(path) ? chosen.filter((item) => item !== path) : [...chosen, path]);
  };

  const submit = async () => {
    if (request.for === "edit") return onInsert(rewriteImage(request.image, photos[0].style));
    const added = photos.flatMap(({ path, prepared }) =>
      prepared ? [{ path, draft: id, blob: prepared.blob, detail: prepared.detail, savedAt: Date.now() }] : [],
    );
    try {
      if (added.length) await photoStore.save(added);
    } catch {
      return setFailure(t("사진을 저장하지 못했습니다. 브라우저의 저장 공간을 확인하세요."));
    }
    const [first] = photos;
    if (isBody) onInsert(photos.map(({ path, style }) => createImage(path, style)).join("\n\n"));
    else onCover({ path: first.path, alt: first.style.alt });
  };

  if (step === "set") {
    const count = photos.length;
    return (
      <>
        <PhotoForm
          photos={photos}
          problems={problems}
          isPreparing={isPreparing}
          isCover={request.for === "cover"}
          canRemove={request.for !== "edit"}
          onChange={change}
          onRemove={remove}
          onDismiss={dismiss}
        />
        {failure && (
          <p role="alert" className="shrink-0 px-4 pb-3 text-[13px] text-hash lg:px-5">
            {failure}
          </p>
        )}
        <Footer
          label={request.for === "edit" ? t("적용") : isBody ? t("{{count}}장 넣기", { count }) : t("대표 이미지로 쓰기")}
          disabled={!count || isPreparing}
          onSubmit={submit}
          onClose={onClose}
          onMore={
            isBody || (!count && request.for === "cover")
              ? () => {
                  setChosen([]);
                  setStep("pick");
                }
              : undefined
          }
        />
      </>
    );
  }

  return (
    <Tabs.Root value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 flex-col">
      <Tabs.List aria-label={t("사진을 가져올 곳")} className="flex shrink-0 border-b max-lg:bg-shell max-lg:px-safe lg:gap-6 lg:px-5">
        <SourceTab value="upload">{t("새로 올리기")}</SourceTab>
        <SourceTab value="library">
          <span className="lg:hidden">{t("올린 사진")}</span>
          <span className="max-lg:hidden">{t("올린 사진에서 고르기")}</span>
        </SourceTab>
        {isBody && <SourceTab value="youtube">{t("유튜브")}</SourceTab>}
      </Tabs.List>
      <Tabs.Content value="upload" className={PANE}>
        <UploadPane multiple={isBody} onFiles={receive} />
      </Tabs.Content>
      <Tabs.Content value="library" className={PANE}>
        <LibraryPane document={document} token={token} chosen={chosen} onChoose={choose} onExpire={onExpire} />
        <Footer
          label={t("다음")}
          disabled={!chosen.length}
          onClose={onClose}
          onSubmit={() => {
            addPaths(chosen);
            setStep("set");
          }}
        />
      </Tabs.Content>
      <Tabs.Content value="youtube" className={PANE}>
        <YoutubePane address={address} id={video} onChange={setAddress} />
        <Footer label={t("영상 넣기")} disabled={!video} onClose={onClose} onSubmit={() => video && onInsert(createVideo(video))} />
      </Tabs.Content>
    </Tabs.Root>
  );
}

const SourceTab = ({ value, children }: { value: string; children: React.ReactNode }) => (
  <TabTrigger value={value} className="h-11 flex-1 justify-center gap-0 after:hidden lg:h-[38px] lg:flex-none lg:text-[13px]">
    {children}
  </TabTrigger>
);

type FooterProps = { label: string; disabled: boolean; onSubmit: () => void; onClose: () => void; onMore?: () => void };

const Footer = ({ label, disabled, onSubmit, onClose, onMore }: FooterProps) => {
  const { t } = useTranslation();
  return (
    <div className="flex shrink-0 items-center gap-2 border-t px-4 pt-2.5 pb-[calc(14px+env(safe-area-inset-bottom))] max-lg:bg-shell lg:px-5 lg:py-3">
      {onMore && (
        <button type="button" onClick={onMore} className={cn(buttonStyle("outline"), "shrink-0 px-3.5")}>
          <Icon name="plus" size={14} />{t("더 고르기")}
        </button>
      )}
      <button type="button" onClick={onClose} className={cn(buttonStyle("outline"), "ml-auto max-lg:hidden")}>
        {t("취소")}
      </button>
      <button type="button" disabled={disabled} onClick={onSubmit} className={cn(buttonStyle(), "max-lg:flex-1")}>
        {label}
      </button>
    </div>
  );
};
