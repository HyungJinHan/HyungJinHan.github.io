/** 설정이 내려가는 칸. PC 는 화면 안의 칸, 휴대폰은 화면 전체다 */
export function scrollBoxOf(element: HTMLElement) {
  let box = element.parentElement;
  while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
  return box ?? document.documentElement;
}
