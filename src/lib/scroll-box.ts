/** 설정이 내려가는 칸. PC 는 화면 안의 칸, 휴대폰은 화면 전체다 */
export function scrollBoxOf(element: HTMLElement) {
  let box = element.parentElement;
  while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
  return box ?? document.documentElement;
}

/** 움직임을 줄여 달라고 해 둔 기기에서는 바로 옮긴다 */
export const scrollStyle = (): ScrollBehavior => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

/** 이만큼 움직임이 없으면 멈춘 것으로 본다 */
const REST = 200;

/** 부드럽게 옮기고, 멈추면 알린다. 돌려주는 함수를 부르면 알리지 않는다 */
export function glide(box: HTMLElement, top: number, onRest: () => void) {
  const stopper = new AbortController();
  let timer = 0;
  const stop = () => {
    clearTimeout(timer);
    stopper.abort();
  };
  const wait = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      stop();
      onRest();
    }, REST);
  };
  const target = box === document.documentElement ? document : box;
  target.addEventListener("scroll", wait, { passive: true, signal: stopper.signal });
  wait();
  box.scrollTo({ top, behavior: scrollStyle() });
  return stop;
}
