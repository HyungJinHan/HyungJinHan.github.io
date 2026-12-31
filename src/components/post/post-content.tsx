"use client";

import { useRef, useState, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { OnWhite } from "@/components/ui/on-white";
import { defaultLanguage } from "@/lib/i18n";
import { LANGUAGES, type Language } from "@/lib/languages";
import { cn } from "@/lib/utils";
import { FootnotePeek, useFootnotePeek } from "./footnote-peek";

const SHOW_FOR = 2000;

async function copyCode(button: HTMLElement) {
  await navigator.clipboard.writeText(button.closest("figure")?.querySelector("code")?.textContent ?? "");
  button.dataset.copied = "";
  setTimeout(() => delete button.dataset.copied, SHOW_FOR);
}

/** 고른 보기를 다시 누르면 고르지 않은 것으로 되돌린다 */
function toggleChoice(input: HTMLInputElement) {
  const wasPicked = "picked" in input.dataset;
  for (const other of input.closest("ol")!.querySelectorAll<HTMLElement>("[data-picked]")) delete other.dataset.picked;
  if (wasPicked) input.checked = false;
  else input.dataset.picked = "";
}

type PostContentProps = { html: string; /** 글을 쓴 언어 */ language?: Language; className?: string };

/** 미리 만든 글 HTML 을 그리고, 코드 복사, 보기 고르기, 이미지 크게 보기를 붙인다. 각주는 번호 옆에서 미리 보인다 */
export function PostContent({ html, language = defaultLanguage, className }: PostContentProps) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [image, setImage] = useState<{ src: string; alt: string } | null>(null);
  const { peek, contentProps, handleTap, ...peekProps } = useFootnotePeek();
  const lang = LANGUAGES[language].tag;

  const handleClick = (event: MouseEvent) => {
    if (handleTap(event)) return;
    const target = event.target as HTMLElement;
    const copy = target.closest<HTMLElement>("[data-copy]");
    if (copy) return void copyCode(copy);
    if (target instanceof HTMLInputElement && target.type === "radio") return toggleChoice(target);
    if (target instanceof HTMLImageElement && !target.closest("a")) {
      setImage({ src: target.src, alt: target.alt });
      dialog.current?.showModal();
    }
  };

  return (
    <>
      <div lang={lang} className={cn("post-content", className)} onClick={handleClick} {...contentProps} dangerouslySetInnerHTML={{ __html: html }} />
      {peek && <FootnotePeek {...peekProps} peek={peek} lang={lang} onClick={handleClick} />}
      <dialog
        ref={dialog}
        aria-label={t("이미지 크게 보기")}
        onClick={() => dialog.current?.close()}
        className="m-auto max-h-[92dvh] max-w-[94vw] cursor-zoom-out bg-transparent outline-none backdrop:bg-black/70 open:animate-fade-in"
      >
        {image && (
          <OnWhite className="block rounded-md">
            <img src={image.src} alt={image.alt} className="max-h-[92dvh] max-w-full object-contain" />
          </OnWhite>
        )}
      </dialog>
    </>
  );
}
