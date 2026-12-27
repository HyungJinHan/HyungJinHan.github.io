const BUSY_FOR = 8;

/** 긴 일을 잘게 나눈다. 오래 붙잡고 있었으면 브라우저가 스크롤과 클릭을 먼저 처리하게 비켜 준다 */
export function takeTurns() {
  let since = performance.now();
  /** 비켜 주었으면 true */
  return async (signal: AbortSignal) => {
    if (performance.now() - since < BUSY_FOR) return false;
    await new Promise((resolve) => setTimeout(resolve));
    signal.throwIfAborted();
    since = performance.now();
    return true;
  };
}
