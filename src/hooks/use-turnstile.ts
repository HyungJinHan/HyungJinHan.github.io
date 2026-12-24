"use client";

import { useEffect, useRef } from "react";

type Turnstile = {
  render: (box: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const WAIT = 15_000;
let loading: Promise<Turnstile> | undefined;

const load = () =>
  (loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile")));
    script.onerror = () => {
      loading = undefined;
      script.remove();
      reject(new Error("turnstile"));
    };
    document.head.append(script);
  }));

/** 사람이 보낸 것인지 Cloudflare 에 확인받는다. 대개 화면에 아무것도 나오지 않고, 의심스러울 때만 box 에 확인 칸이 나온다 */
export function useTurnstile(key: string) {
  const box = useRef<HTMLDivElement>(null);
  const token = useRef("");
  const waiting = useRef<((token: string) => void) | null>(null);
  const reset = useRef(() => {});

  useEffect(() => {
    if (!key) return;
    let remove = () => {};
    let isLeft = false;
    load().then(
      (turnstile) => {
        if (isLeft || !box.current) return;
        const id = turnstile.render(box.current, {
          sitekey: key,
          appearance: "interaction-only",
          language: "ko",
          theme: document.documentElement.dataset.theme,
          callback: (value: string) => {
            token.current = value;
            waiting.current?.(value);
          },
          "expired-callback": () => (token.current = ""),
        });
        reset.current = () => turnstile.reset(id);
        remove = () => turnstile.remove(id);
      },
      () => {}, // 받지 못하면 getToken 이 기다리다 빈 값을 준다
    );
    return () => {
      isLeft = true;
      remove();
    };
  }, [key]);

  /** 확인이 끝날 때까지 기다린다. 끝나지 않으면 빈 값. 한 번 쓴 표는 다시 쓸 수 없어 새로 받아 둔다 */
  const getToken = async () => {
    const value =
      token.current ||
      (await new Promise<string>((resolve) => {
        waiting.current = resolve;
        setTimeout(() => resolve(""), WAIT);
      }));
    waiting.current = null;
    token.current = "";
    return value;
  };
  return { box, getToken, renew: () => reset.current() };
}
