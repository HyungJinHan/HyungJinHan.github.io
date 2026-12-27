import { takeTurns } from "./turns";

type Box = { x: number; y: number; width: number; height: number };
export type Piece = Box &
  (
    | { kind: "text"; text: string; size: number; face: [style: string, family: string]; color: string }
    | { kind: "box"; color: string; radius: number }
    | { kind: "image"; image: HTMLImageElement; isCover: boolean; back: string; empty: string }
  );

/** 화면에 글자로 보이지 않는 것 */
const NOT_TEXT = "script, style, svg, button, dialog, .katex-mathml, .sr-only";
/** 배경이나 테두리가 있을 만한 것. 코드의 낱말과 수식의 조각은 너무 많고 배경이 없다 */
const BOXES = ":not(pre *, svg *, .katex *)";
const CLEAR = "rgba(0, 0, 0, 0)";

/** 글에서 그릴 것을 자리와 함께 모은다. 자리는 글의 왼쪽 위를 0 으로 센다 */
export async function scanArticle(article: HTMLElement, signal: AbortSignal) {
  const pieces: Piece[] = [];
  const turn = takeTurns();
  const styles = new Map<Element, CSSStyleDeclaration>();
  const styleOf = (element: Element) => {
    const known = styles.get(element);
    if (known) return known;
    const style = getComputedStyle(element);
    styles.set(element, style);
    return style;
  };
  const empty = getComputedStyle(document.documentElement).getPropertyValue("--selected");

  let origin = article.getBoundingClientRect();
  const wait = async () => {
    // 비켜 준 사이에 스크롤했을 수 있다
    if (await turn(signal)) origin = article.getBoundingClientRect();
  };
  const place = (rect: DOMRect): Box => ({ x: rect.left - origin.left, y: rect.top - origin.top, width: rect.width, height: rect.height });

  for (const element of article.querySelectorAll<HTMLElement>(BOXES)) {
    await wait();
    const rect = element.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 1) continue;
    const box = place(rect);
    if (element instanceof HTMLImageElement) {
      pieces.push({ kind: "image", ...box, image: element, isCover: styleOf(element).objectFit === "cover", back: styleOf(element).backgroundColor, empty });
      continue;
    }
    if (element.matches("iframe, video")) {
      pieces.push({ kind: "box", ...box, color: empty, radius: 4 });
      continue;
    }
    if (element.matches(".diagram > svg")) {
      pieces.push({ kind: "image", ...box, image: await drawDiagram(element, rect), isCover: false, back: CLEAR, empty: CLEAR });
      signal.throwIfAborted();
      origin = article.getBoundingClientRect();
      continue;
    }
    if (element instanceof SVGElement) continue;
    const style = styleOf(element);
    if (style.backgroundColor !== CLEAR) pieces.push({ kind: "box", ...box, color: style.backgroundColor, radius: parseFloat(style.borderRadius) || 0 });
    if (element.tagName === "HR") pieces.push({ kind: "box", ...box, color: style.borderTopColor, radius: 0 });
    if (parseFloat(style.borderLeftWidth) > 2) pieces.push({ kind: "box", ...box, width: parseFloat(style.borderLeftWidth), color: style.borderLeftColor, radius: 0 });
    const mark = /^H[2-4]$/.test(element.tagName) && getComputedStyle(element, "::before");
    if (mark && mark.content !== "none") {
      pieces.push({ kind: "text", ...box, height: parseFloat(style.lineHeight) || box.height, text: "#".repeat(Number(element.tagName[1])), ...fontOf(mark) });
    }
  }

  const texts = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    await wait();
    const node = texts.currentNode as Text;
    const parent = node.parentElement!;
    if (!node.data.trim() || parent.closest(NOT_TEXT) || !parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const font = fontOf(styleOf(parent));
    for (const { text, rect } of splitLines(node)) pieces.push({ kind: "text", ...place(rect), text, ...font });
  }
  return pieces;
}

const fontOf = (style: CSSStyleDeclaration) => ({
  size: parseFloat(style.fontSize),
  face: [`${style.fontStyle} ${style.fontWeight}`, style.fontFamily] as [string, string],
  color: style.color,
});

/** 화면에서 줄이 바뀐 자리대로 글자를 나눈다 */
function splitLines(node: Text) {
  const range = document.createRange();
  const rectsOf = (from: number, to: number) => {
    range.setStart(node, from);
    range.setEnd(node, to);
    return range.getClientRects();
  };
  const lines: { text: string; rect: DOMRect }[] = [];
  let from = 0;
  for (const part of node.data.split("\n")) {
    const end = from + part.length;
    let rects = part.trim() ? [...rectsOf(from, end)].filter(({ width }) => width > 0) : [];
    let start = from;
    while (rects.length > 0) {
      const rect = rects[0];
      // 이 줄에 드는 마지막 글자를 반씩 좁혀 찾는다
      let last = end;
      if (rects.length > 1) {
        let low = start + 1;
        while (low < last) {
          const middle = Math.ceil((low + last) / 2);
          const tail = [...rectsOf(start, middle)].at(-1);
          if (tail && tail.top > rect.top + rect.height / 2) last = middle - 1;
          else low = middle;
        }
      }
      lines.push({ text: node.data.slice(start, last).trim(), rect });
      start = last;
      rects = rects.slice(1);
    }
    from = end + 1;
  }
  return lines;
}

const PAINT = ["fill", "stroke", "stroke-width", "stroke-dasharray", "opacity", "fill-opacity", "stroke-opacity", "font-family", "font-size", "font-weight", "text-anchor", "display", "visibility", "color", "background-color"];

/** 다이어그램을 그림으로 바꾼다. 밖에서는 글의 스타일이 닿지 않아 지금 색을 하나씩 적어 넣는다 */
async function drawDiagram(diagram: Element, { width, height }: DOMRect) {
  const copy = diagram.cloneNode(true) as Element;
  const copies = [copy, ...copy.querySelectorAll<SVGElement>("*")];
  [diagram, ...diagram.querySelectorAll("*")].forEach((element, index) => {
    const style = getComputedStyle(element);
    for (const name of PAINT) (copies[index] as SVGElement).style?.setProperty(name, style.getPropertyValue(name));
  });
  for (const style of copy.querySelectorAll("style")) style.remove();
  copy.setAttribute("width", String(width));
  copy.setAttribute("height", String(height));
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode().catch(() => {}); // 그리지 못하면 비워 둔다
  return image;
}
