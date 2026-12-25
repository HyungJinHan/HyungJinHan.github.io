import { storageName } from "@/config/base-path";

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

/** 쉬는 일주일 동안은 막혔는지 알아보지도 않는다 */
export const isResting = ({ restedAt, isHelping }: Memory, now: number) => !isHelping && restedAt !== undefined && restedAt <= now && now - restedAt < WEEK;

/** 방법을 보고 새로 열었는데도 막혀 있으면 방법을 다시 보인다 */
export function firstStep(isBlocked: boolean, { isHelping }: Memory): Step | null {
  if (isBlocked) return isHelping ? "how" : "ask";
  return isHelping ? "thanks" : null;
}

const canReach = (url: string) =>
  fetch(url, { method: "HEAD", mode: "no-cors", cache: "no-store" }).then(
    () => true,
    () => false,
  );

/** 광고 코드에만 닿지 못하면 막아 둔 것으로 본다. 블로그에도 닿지 못하면 인터넷이 끊긴 것이라 알 수 없다(null) */
export async function findBlocked(client: string): Promise<boolean | null> {
  if (await canReach(adScript(client))) return false;
  return (await canReach(location.href)) || null;
}
