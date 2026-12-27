"use client";

import { useEffect, useRef, type PointerEvent, type RefObject } from "react";
import { isInTile, paintTile, TILE } from "@/lib/minimap/paint";
import { place, scrollAt, scrollBy, type Layout } from "@/lib/minimap/position";
import { scanArticle, type Piece } from "@/lib/minimap/scan";
import { takeTurns } from "@/lib/minimap/turns";

/** 크기가 바뀌는 동안에는 기다렸다가 멈춘 뒤에 다시 그린다 */
const SETTLE = 250;

const getArticle = () => document.querySelector<HTMLElement>("article[data-url]");
const whenIdle = (run: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(run, { timeout: 2000 }) : setTimeout(run, 200));

function measure(article: HTMLElement, box: HTMLElement, picture: HTMLElement): Layout | null {
  const { top, width, height } = article.getBoundingClientRect();
  // 다음 글을 받는 동안에는 감춰져 크기가 없다
  if (!width || !box.clientHeight) return null;
  return { top: top + window.scrollY, height, viewTop: parseFloat(getComputedStyle(box.parentElement!).top) || 0, viewHeight: box.clientHeight, scale: picture.clientWidth / width };
}

type Parts = Record<"box" | "picture" | "slider", RefObject<HTMLDivElement | null>>;

/**
 * 글이 뜬 뒤에 한 번 그려 두고, 스크롤할 때는 그림과 네모를 옮기기만 한다.
 * 글의 크기나 테마가 바뀌면 다시 그리고, 사진이 늦게 뜨면 그 자리만 다시 그린다
 */
export function useMinimap({ box, picture, slider }: Parts) {
  const layout = useRef<Layout>(null);
  const grab = useRef<{ y: number; scroll: number }>(null);

  useEffect(() => {
    const article = getArticle();
    const [boxNode, pictureNode, sliderNode] = [box.current, picture.current, slider.current];
    if (!article || !boxNode || !pictureNode || !sliderNode) return;
    let pieces: Piece[] = [];
    let job = new AbortController();
    let timer = 0;
    let frame = 0;

    const move = () => {
      if (!layout.current) return;
      const { offset, y, height } = place(window.scrollY, layout.current);
      pictureNode.style.transform = `translateY(${-offset}px)`;
      sliderNode.style.transform = `translateY(${y}px)`;
      sliderNode.style.height = `${height}px`;
    };
    const moveSoon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(move);
    };
    const paint = (canvas: HTMLCanvasElement, index: number, { scale }: Layout) =>
      paintTile(canvas, index, pieces.filter((piece) => isInTile(piece, index, scale)), pictureNode.clientWidth, scale);

    const draw = async (signal: AbortSignal) => {
      await document.fonts.ready;
      signal.throwIfAborted();
      const found = await scanArticle(article, signal);
      const now = measure(article, boxNode, pictureNode);
      if (!now) return;
      pieces = found;
      const count = Math.ceil((now.height * now.scale) / TILE);
      const turn = takeTurns();
      const canvases: HTMLCanvasElement[] = [];
      for (let index = 0; index < count; index++) {
        const canvas = document.createElement("canvas");
        canvas.className = "block w-full";
        paint(canvas, index, now);
        canvases.push(canvas);
        await turn(signal);
      }
      // 다 그린 뒤에 한꺼번에 바꿔 깜빡이지 않게 한다
      layout.current = now;
      pictureNode.replaceChildren(...canvases);
      move();
      pictureNode.dataset.ready = sliderNode.dataset.ready = "";
    };
    const redraw = () => {
      job.abort();
      job = new AbortController();
      const { signal } = job;
      whenIdle(() => {
        if (!signal.aborted) draw(signal).catch((error: unknown) => signal.aborted || console.error(error));
      });
    };
    const redrawSoon = () => {
      clearTimeout(timer);
      timer = window.setTimeout(redraw, SETTLE);
    };
    const resize = () => {
      layout.current = measure(article, boxNode, pictureNode);
      moveSoon();
    };

    let size = "";
    const articleSize = new ResizeObserver(() => {
      const next = `${article.offsetWidth}x${article.offsetHeight}`;
      if (next === size || !article.offsetWidth) return;
      if (size) redrawSoon();
      else redraw();
      size = next;
    });
    articleSize.observe(article);
    // 터미널을 열거나 창의 높이를 바꾸면 그림은 그대로 두고 자리만 다시 잡는다
    const boxSize = new ResizeObserver(() => layout.current && resize());
    boxSize.observe(boxNode);
    const theme = new MutationObserver(redrawSoon);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme", "data-color"] });
    const showImage = ({ target }: Event) => {
      const now = layout.current;
      if (!now) return;
      for (const piece of pieces) {
        if (piece.kind !== "image" || piece.image !== target) continue;
        [...pictureNode.children].forEach((canvas, index) => isInTile(piece, index, now.scale) && paint(canvas as HTMLCanvasElement, index, now));
      }
    };
    article.addEventListener("load", showImage, true);
    document.fonts.addEventListener("loadingdone", redrawSoon);
    window.addEventListener("scroll", moveSoon, { passive: true });
    return () => {
      job.abort();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      articleSize.disconnect();
      boxSize.disconnect();
      theme.disconnect();
      article.removeEventListener("load", showImage, true);
      document.fonts.removeEventListener("loadingdone", redrawSoon);
      window.removeEventListener("scroll", moveSoon);
    };
  }, [box, picture, slider]);

  const scrollTo = (top: number) => window.scrollTo({ top, behavior: "instant" });
  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      const now = layout.current;
      if (!now || event.button !== 0) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      const y = event.clientY - event.currentTarget.getBoundingClientRect().top;
      const view = place(window.scrollY, now);
      // 네모 바깥을 누르면 그곳으로 가서 이어서 끈다
      if (y < view.y || y > view.y + view.height) scrollTo(scrollAt(y, view.offset, now));
      grab.current = { y: event.clientY, scroll: window.scrollY };
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!grab.current || !layout.current) return;
      scrollTo(scrollBy(grab.current.scroll, event.clientY - grab.current.y, layout.current));
    },
    onLostPointerCapture: () => {
      grab.current = null;
    },
  };
}
