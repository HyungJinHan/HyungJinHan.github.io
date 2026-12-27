type Place = { element: HTMLElement; top: number };

const lineOf = (element: HTMLElement) => Number(element.dataset.line);

/** 본문의 줄이 미리보기에서 놓인 자리. 여러 줄인 표나 코드 안에서는 줄 수로 짐작한다 */
function findPlace(content: HTMLElement, line: number): Place | null {
  let element: HTMLElement | undefined;
  let next: HTMLElement | undefined;
  // 각주처럼 본문과 다른 순서로 나오는 것도 있어 끝까지 본다
  for (const item of content.querySelectorAll<HTMLElement>("[data-line]")) {
    if (lineOf(item) > line) {
      if (!next || lineOf(item) < lineOf(next)) next = item;
    } else if (!element || lineOf(item) >= lineOf(element)) element = item;
  }
  if (!element) return null;
  const { top, bottom } = element.getBoundingClientRect();
  if (!next) return { element, top };
  const end = element.contains(next) ? next.getBoundingClientRect().top : bottom;
  return { element, top: top + ((end - top) * (line - lineOf(element))) / (lineOf(next) - lineOf(element)) };
}

/** 가려진 자리면 위에서 3분의 1쯤에 오게 옮긴다. 이미 보이면 화면을 움직이지 않는다 */
function moveTo(scroller: HTMLElement, top: number, behavior: ScrollBehavior) {
  const area = scroller.getBoundingClientRect();
  if (top >= area.top + 8 && top <= area.bottom - 60) return;
  scroller.scrollBy({ top: top - area.top - area.height / 3, behavior });
}

const FLASH = "color-mix(in srgb, var(--accent) 24%, transparent)";

/** 본문에서 누른 줄로 옮기고, 어디인지 알 수 있게 잠깐 밝힌다 */
export function pointAt(scroller: HTMLElement, line: number) {
  const place = findPlace(scroller, line);
  if (!place) return;
  show(scroller, place);
}

function show(scroller: HTMLElement, { element, top }: Place) {
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  moveTo(scroller, top, isStill ? "auto" : "smooth");
  element.animate(
    [
      { backgroundColor: FLASH, boxShadow: `0 0 0 4px ${FLASH}`, offset: 0 },
      { backgroundColor: FLASH, boxShadow: `0 0 0 4px ${FLASH}`, offset: 0.5 },
      { backgroundColor: "transparent", boxShadow: "0 0 0 4px transparent", offset: 1 },
    ],
    1400,
  );
}

/** 누르면 하는 일이 따로 있는 것 */
const BUSY = "a, button, summary, input, label, textarea, iframe, video, img[data-image], [data-copy]";

/** 미리보기에서 누른 곳이 본문의 몇 번째 줄인지. 코드 상자는 누른 높이로 줄을 센다 */
export function lineAtPoint(target: HTMLElement, y: number): number | null {
  if (target.closest(BUSY) || getSelection()?.isCollapsed === false) return null;
  const element = target.closest<HTMLElement>("[data-line]");
  if (!element) return null;
  const code = element.matches(".code-block") && element.querySelector("pre");
  if (!code) return lineOf(element);
  const { top, height } = code.getBoundingClientRect();
  const count = code.textContent!.split("\n").length;
  const { paddingTop, paddingBottom } = getComputedStyle(code);
  const inner = height - parseFloat(paddingTop) - parseFloat(paddingBottom);
  const row = Math.floor(((y - top - parseFloat(paddingTop)) / inner) * count);
  return row < 0 ? lineOf(element) : lineOf(element) + 1 + Math.min(row, count - 1);
}

/** 본문의 그 줄 앞에 커서를 두고 잠깐 밝힌다 */
export function editAt(field: HTMLTextAreaElement, line: number) {
  const from = field.value.split("\n").slice(0, line - 1).join("\n").length + (line > 1 ? 1 : 0);
  field.focus({ preventScroll: true });
  field.setSelectionRange(from, from);
  const scroller = field.parentElement?.parentElement;
  const element = scroller?.querySelector<HTMLElement>(`[data-number="${line}"]`);
  if (scroller && element) show(scroller, { element, top: element.getBoundingClientRect().top });
}

/** 미리보기를 열 때 고치던 줄부터 보인다. 위쪽 사진이 늦게 떠서 밀리면 다시 맞추고, 직접 움직이면 그만둔다 */
export function openAt(scroller: HTMLElement, line: number) {
  const align = () => {
    const place = findPlace(scroller, line);
    if (place) moveTo(scroller, place.top, "auto");
  };
  const stopper = new AbortController();
  const stop = () => stopper.abort();
  align();
  scroller.addEventListener("load", align, { capture: true, signal: stopper.signal });
  for (const type of ["pointerdown", "wheel", "keydown"]) {
    scroller.addEventListener(type, stop, { passive: true, signal: stopper.signal });
  }
  return stop;
}
