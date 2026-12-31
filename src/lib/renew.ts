const CHUNKS = "/_next/static/";
const KEY = "renewed-at";
/** 새로 받아도 또 없으면 되풀이하지 않는다 */
const ONCE = 30_000;
/** 이보다 오래된 이동은 끝난 것이다 */
const MOVING = 20_000;

let moving: { url: string; at: number } | undefined;
let held = 0;
let isWaiting = false;

/** 옮겨 가기 시작한 곳. 옮기다 멈추면 그곳을 새로 연다 */
export const rememberMove = (url: string) => {
  moving = { url: new URL(url, location.href).href, at: Date.now() };
};

/** GitHub 에 저장하는 동안에는 새로 받지 않고 끝날 때까지 미룬다 */
export async function holdRenewal<T>(work: () => Promise<T>): Promise<T> {
  held++;
  try {
    return await work();
  } finally {
    held--;
    if (!held && isWaiting) renew();
  }
}

/** 이미 새로 받아 봤거나, 받아 봤는지 적어 둘 수 없으면 하지 않는다 */
function isFirst() {
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY)) < ONCE) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}

function renew() {
  isWaiting = held > 0;
  if (isWaiting || !isFirst()) return;
  if (moving && Date.now() - moving.at < MOVING && moving.url !== location.href) location.assign(moving.url);
  else location.reload();
}

/**
 * 블로그를 열어 둔 사이에 새로 배포하면 나중에 받으려던 이전 파일이 사라져 화면이 멈춘다. 그때 화면을 새로 받는다.
 * 연결이 끊겨 받지 못한 것은 파일이 있으므로 그대로 둔다
 */
export function renewWhenStale() {
  addEventListener(
    "error",
    ({ target }) => {
      const url = target instanceof HTMLScriptElement ? target.src : target instanceof HTMLLinkElement ? target.href : "";
      if (!url.startsWith(location.origin) || !url.includes(CHUNKS)) return;
      fetch(url, { method: "HEAD", cache: "no-store" }).then(({ status }) => status === 404 && renew(), () => {});
    },
    // 파일을 받지 못한 것은 위로 전해지지 않는다
    { capture: true },
  );
}
