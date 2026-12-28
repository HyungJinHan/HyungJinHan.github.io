"use client";

import { Popover } from "radix-ui";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

/** 스쳐 지나갈 때는 뜨지 않고, 창으로 마우스를 옮기는 동안은 닫히지 않는다 */
const OPEN_AFTER = 50;
const CLOSE_AFTER = 250;
const EDGE = 16;

type Peek = { link: HTMLElement; html: string; padding: { top: number; bottom: number; left: number; right: number } };

const findLink = (target: EventTarget) => (target as HTMLElement).closest<HTMLElement>("a.footnote");

/** 글 맨 아래의 각주에서 돌아가는 화살표를 뺀 내용. 같은 이름이 두 번 나오지 않게 id 는 지운다 */
function readNote(link: HTMLElement) {
  const id = decodeURIComponent(link.getAttribute("href")!.slice(1));
  const note = link.closest(".post-content")?.querySelector(`[id="${CSS.escape(id)}"]`)?.cloneNode(true) as HTMLElement | undefined;
  if (!note) return null;
  note.querySelectorAll(".reversefootnote").forEach((back) => back.remove());
  for (const name of ["id", "data-line"]) note.querySelectorAll(`[${name}]`).forEach((element) => element.removeAttribute(name));
  note.querySelectorAll("p").forEach((line) => !line.textContent?.trim() && !line.childElementCount && line.remove());
  return note.innerHTML.trim();
}

/** 글이 보이는 자리. 위의 제목 줄과 아래 메뉴에 가리지 않게 한다 */
function readPadding(link: HTMLElement) {
  let box = link.parentElement;
  while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
  const page = getComputedStyle(document.documentElement);
  const area = box && box !== document.body && box !== document.documentElement ? box.getBoundingClientRect() : null;
  const top = area?.top ?? (parseFloat(page.scrollPaddingTop) || 0);
  const bottom = area ? innerHeight - area.bottom : parseFloat(page.scrollPaddingBottom) || 0;
  return { top: Math.max(EDGE, top), bottom: Math.max(EDGE, bottom), left: EDGE, right: EDGE };
}

/** 각주 번호에 마우스를 올리거나 손가락으로 누르면 그 자리에 설명을 띄운다. 마우스로 누르면 원래대로 맨 아래 각주로 간다 */
export function useFootnotePeek() {
  const [peek, setPeek] = useState<Peek | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pointer = useRef("");

  const close = () => {
    clearTimeout(timer.current);
    setPeek(null);
  };
  const open = (link: HTMLElement) => {
    clearTimeout(timer.current);
    const html = readNote(link);
    if (html) setPeek({ link, html, padding: readPadding(link) });
    return Boolean(html);
  };
  const later = (run: () => void, wait: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(run, wait);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const isOpen = peek !== null;
  useEffect(() => {
    if (!isOpen) return;
    const hide = ({ target }: Event) => (target as HTMLElement).closest?.("[data-footnote-peek]") || setPeek(null);
    addEventListener("scroll", hide, { capture: true, passive: true });
    return () => removeEventListener("scroll", hide, { capture: true });
  }, [isOpen]);

  const contentProps = {
    onPointerDown: ({ pointerType }: PointerEvent) => {
      pointer.current = pointerType;
    },
    onPointerOver: ({ target, pointerType }: PointerEvent) => {
      const link = pointerType === "touch" ? null : findLink(target);
      if (link) later(() => open(link), peek ? 0 : OPEN_AFTER);
    },
    onPointerOut: ({ target, pointerType }: PointerEvent) => {
      if (pointerType !== "touch" && findLink(target)) later(close, CLOSE_AFTER);
    },
  };

  /** 손가락으로 번호를 눌렀으면 창을 띄우고 true 를 돌려준다 */
  const handleTap = (event: MouseEvent) => {
    const link = findLink(event.target);
    if (!link) return false;
    // 키보드로 누르면 detail 이 0 이다
    if (pointer.current !== "touch" || event.detail === 0) return close(), false;
    if (peek?.link === link) close();
    else if (!open(link)) return false;
    event.preventDefault();
    return true;
  };

  return { peek, close, keep: () => clearTimeout(timer.current), leave: () => later(close, CLOSE_AFTER), contentProps, handleTap };
}

type FootnotePeekProps = Pick<ReturnType<typeof useFootnotePeek>, "close" | "keep" | "leave"> & { peek: Peek; lang: string; onClick: (event: MouseEvent) => void };

export function FootnotePeek({ peek: { link, html, padding }, close, keep, leave, lang, onClick }: FootnotePeekProps) {
  // 어느 번호의 설명인지 번호에도 표시한다
  useEffect(() => {
    link.setAttribute("data-peeked", "");
    return () => link.removeAttribute("data-peeked");
  }, [link]);
  return (
    <Popover.Root open onOpenChange={close}>
      <Popover.Anchor virtualRef={{ current: link }} />
      <Popover.Portal>
        <Popover.Content
          data-footnote-peek=""
          role="status"
          lang={lang}
          side="top"
          align="start"
          alignOffset={-14}
          sideOffset={6}
          collisionPadding={padding}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          // 같은 번호를 다시 누르면 handleTap 이 닫는다
          onInteractOutside={(event) => link.contains(event.target as Node) && event.preventDefault()}
          onPointerEnter={keep}
          onPointerLeave={({ pointerType }) => pointerType !== "touch" && leave()}
          onClick={onClick}
          className="z-50 flex max-h-(--radix-popover-content-available-height) w-max max-w-[min(440px,calc(100vw-32px))] animate-appear gap-2.5 [animation-duration:80ms] overflow-y-auto rounded-md border border-field-line bg-widget px-3.5 py-2.5 shadow-[0_4px_16px_rgb(0_0_0/.35)] outline-none"
        >
          <span aria-hidden="true" className="shrink-0 font-mono text-[13px] leading-6 text-text-dim">
            [{link.textContent}]
          </span>
          <div className="post-content footnote-peek" dangerouslySetInnerHTML={{ __html: html }} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
