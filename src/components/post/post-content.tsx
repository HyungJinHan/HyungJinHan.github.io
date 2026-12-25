"use client";

import { useRef, useState, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { defaultLanguage } from "@/lib/i18n";
import { LANGUAGES, type Language } from "@/lib/languages";
import { cn } from "@/lib/utils";

const SHOW_FOR = 2000;

async function copyCode(button: HTMLElement) {
  await navigator.clipboard.writeText(button.closest("figure")?.querySelector("code")?.textContent ?? "");
  button.dataset.copied = "";
  setTimeout(() => delete button.dataset.copied, SHOW_FOR);
}

type PostContentProps = { html: string; /** 글을 쓴 언어 */ language?: Language; className?: string };

/** 미리 만든 글 HTML 을 그리고, 코드 복사와 이미지 크게 보기를 붙인다 */
export function PostContent({ html, language = defaultLanguage, className }: PostContentProps) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [image, setImage] = useState<{ src: string; alt: string } | null>(null);

  const handleClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    const copy = target.closest<HTMLElement>("[data-copy]");
    if (copy) return void copyCode(copy);
    if (target instanceof HTMLImageElement && !target.closest("a")) {
      setImage({ src: target.src, alt: target.alt });
      dialog.current?.showModal();
    }
  };

  return (
    <>
      <div lang={LANGUAGES[language].tag} className={cn("post-content", className)} onClick={handleClick} dangerouslySetInnerHTML={{ __html: html }} />
      <dialog
        ref={dialog}
        aria-label={t("이미지 크게 보기")}
        onClick={() => dialog.current?.close()}
        className="m-auto max-h-[92dvh] max-w-[94vw] cursor-zoom-out bg-transparent outline-none backdrop:bg-black/70 open:animate-fade-in"
      >
        {image && <img src={image.src} alt={image.alt} className="max-h-[92dvh] max-w-full rounded-md bg-white object-contain" />}
      </dialog>
    </>
  );
}
