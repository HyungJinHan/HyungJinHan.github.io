import { storageName } from "@/config/base-path";
import { currentSession } from "@/lib/admin/auth";

/** 광고를 막아 둔 방문자에게 하는 부탁이 어디까지 왔는지 */
export type Step = "ask" | "how" | "later" | "thanks";

/** 이 브라우저가 기억하는 것 */
type Memory = {
  /** «다음에 할게요» 를 누른 때 */
  restedAt?: number;
  /** 허용하는 방법까지 보았다. 다음에 열었을 때 광고가 나오면 고맙다고 한다 */
  isHelping?: boolean;
};

const KEY = storageName("race-notice");
const WEEK = 7 * 24 * 60 * 60_000;

export const adScript = (client: string) => `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;

export function readMemory(): Memory {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") ?? {};
  } catch {
    return {};
  }
}

export function remember(memory: Memory) {
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // 저장할 수 없는 브라우저에서는 다음에 다시 부탁한다
  }
}

/** 글 관리에는 블로그 주인만 로그인한다. 자기 블로그의 광고를 켜 달라고 부탁하지 않는다 */
export function isOwner() {
  try {
    return currentSession() !== null;
  } catch {
    // 저장소를 막아 둔 브라우저에는 로그인도 남지 않는다
    return false;
  }
}

/** 쉬는 일주일 동안은 막혔는지 알아보지도 않는다 */
export const isResting = ({ restedAt, isHelping }: Memory, now: number) => !isHelping && restedAt !== undefined && restedAt <= now && now - restedAt < WEEK;

/** 방법을 보고 새로 열었는데도 막혀 있으면 방법을 다시 보인다 */
export function firstStep(isBlocked: boolean, { isHelping }: Memory): Step | null {
  if (isBlocked) return isHelping ? "how" : "ask";
  return isHelping ? "thanks" : null;
}

const canReach = (url: string, init: RequestInit) =>
  fetch(url, init).then(
    () => true,
    () => false,
  );

/** 광고 코드는 실행되면 이 자리에 표시를 남긴다 */
const areAdsRunning = () => (window as { adsbygoogle?: { loaded?: boolean } }).adsbygoogle?.loaded === true;

/** 느린 인터넷에서 광고 코드가 뒤늦게 실행되는 것을 기다린다 */
async function waitForAds() {
  for (let left = 10; left > 0; left -= 1) {
    if (areAdsRunning()) return true;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return areAdsRunning();
}

/**
 * 광고 코드가 받아지지도 실행되지도 않을 때만 막아 둔 것으로 본다. 막지 않은 사람에게 부탁하는 것이 더 나쁘다.
 * 블로그에도 닿지 못하면 인터넷이 끊긴 것이라 알 수 없다(null)
 */
export async function findBlocked(client: string): Promise<boolean | null> {
  // 화면에 넣은 광고 코드와 똑같이 부른다. HEAD 로 부르면 막지 않은 브라우저에서도 실패할 수 있다
  if (areAdsRunning() || (await canReach(adScript(client), { credentials: "same-origin" })) || (await waitForAds())) return false;
  return (await canReach(location.href, { method: "HEAD", cache: "no-store" })) || null;
}
