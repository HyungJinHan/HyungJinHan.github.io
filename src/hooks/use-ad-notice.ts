"use client";

import { useEffect, useState } from "react";
import { findBlocked, firstStep, isOwner, isResting, readMemory, remember, type Step } from "@/lib/ad-notice";

/** 인사를 읽을 만큼 두었다가 치운다 */
const GOODBYE = 6000;

/** 내 컴퓨터에서 광고 없이 모양을 볼 때. 주소 뒤에 ?turtle=tired 나 ?turtle=running 을 붙인다. 배포한 블로그에서는 듣지 않는다 */
function readPreview() {
  if (process.env.NODE_ENV !== "development") return null;
  return { tired: true, running: false }[new URLSearchParams(location.search).get("turtle") ?? ""] ?? null;
}

/** 광고를 막아 둔 방문자에게 보일 것. 켜지 않았으면 client 가 비어 있다 */
export function useAdNotice(client: string) {
  const [step, setStep] = useState<Step | null>(null);

  useEffect(() => {
    let isGone = false;
    const memory = readMemory();
    const preview = readPreview();
    if (preview === null && (!client || isOwner())) return;
    if (isResting(memory, Date.now())) return;
    void Promise.resolve(preview ?? findBlocked(client)).then((isBlocked) => {
      if (isGone || isBlocked === null) return;
      const first = firstStep(isBlocked, memory);
      if (first === "thanks") remember({});
      setStep(first);
    });
    return () => {
      isGone = true;
    };
  }, [client]);

  useEffect(() => {
    if (step !== "later") return;
    const timer = setTimeout(() => setStep(null), GOODBYE);
    return () => clearTimeout(timer);
  }, [step]);

  return {
    step,
    /** 차단 앱이 스스로 화면을 새로 열기도 해서, 방법을 볼 때 적어 둔다 */
    showHow: () => {
      remember({ isHelping: true });
      setStep("how");
    },
    rest: () => {
      remember({ restedAt: Date.now() });
      setStep("later");
    },
    close: () => setStep(null),
  };
}
