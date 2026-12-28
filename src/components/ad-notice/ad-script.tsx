"use client";

import { useEffect } from "react";
import { adScript, isOwner } from "@/lib/ad-notice";

/**
 * 구글 광고 코드. 글 관리의 로그인 정보는 같은 주소의 화면이면 어디서나 읽을 수 있다.
 * 남이 만든 코드가 거기에 닿지 못하게, 글 관리에 로그인한 브라우저에서는 부르지 않는다
 */
export function AdScript({ client }: { client: string }) {
  useEffect(() => {
    const src = adScript(client);
    if (isOwner() || document.querySelector(`script[src="${src}"]`)) return;
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.head.append(script);
  }, [client]);

  // 애드센스가 블로그 주인을 확인할 때 읽는다. 광고 코드는 화면이 열린 다음에 들어가 여기 따로 적어 둔다
  return <meta name="google-adsense-account" content={client} />;
}
