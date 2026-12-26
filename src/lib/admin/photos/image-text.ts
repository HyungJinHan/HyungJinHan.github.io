import { readLines } from "../lines";

type Place = "center" | "left" | "right";
export type ImageStyle = {
  /** 무엇이 보이는 사진인지 */
  alt: string;
  /** 글 너비의 몇 %. null 이면 원래 크기 */
  width: number | null;
  place: Place;
  /** 왼쪽이나 오른쪽에 둔 사진 옆으로 글이 흐르는지. 아니면 글은 사진 아래에서 시작한다 */
  wraps: boolean;
  shadow: boolean;
  /** 사진 아래 글. 옆으로 글이 흐르는 사진에는 붙지 않는다 */
  caption: string;
};

export const PLAIN: ImageStyle = { alt: "", width: null, place: "center", wraps: false, shadow: false, caption: "" };
export const MIN_WIDTH = 10;

/** 본문에 적힌 사진 하나와 그 자리 */
export type FoundImage = {
  from: number;
  to: number;
  style: ImageStyle;
  raw: { alt: string; target: string; attrs: string; caption: string; indent: string };
};

const IMAGE = /!\[((?:[^[\]\\]|\\.|\[[^\]]*\])*)\](\((?:[^()\n]|\([^()\n]*\))*\)|\[[^\]\n]+\])(\{:[^}\n]*\})?/g;
const CAPTION = /^[ \t]*\n[ \t]*_(\S(?:.*\S)?)_[ \t]*(?=\n|$)/;
const ATTRIBUTE = /[.#][\w-]+|[\w:-]+=(?:"[^"]*"|'[^']*')|[^\s{}:]+/g;

const isSize = (attr: string) => /^(width|height)=|^\.w-\d+$/.test(attr);
const isPlace = (attr: string) => /^\.(align-)?(left|right)$/.test(attr);
/** 블로그 문법의 .left · .right 는 글이 옆으로 흐르는 것이라, 자리만 옮기는 것은 이름을 따로 둔다 */
const toPlaceAttribute = ({ place, wraps }: ImageStyle) => (place === "center" ? null : `.${wraps ? "" : "align-"}${place}`);
const split = (attrs: string): string[] => attrs.replace(/^\{:|\}$/g, "").match(ATTRIBUTE) ?? [];

function readStyle(alt: string, attrs: string[], caption: string): ImageStyle {
  const place = attrs.find(isPlace);
  const width = attrs.map((attr) => /^width=["'](\d+)%["']$/.exec(attr) ?? /^\.w-(\d+)$/.exec(attr)).find(Boolean);
  return {
    alt: alt.replace(/\\([\\[\]])/g, "$1"),
    width: width ? Number(width[1]) : null,
    place: !place ? "center" : place.endsWith("left") ? "left" : "right",
    wraps: place === ".left" || place === ".right",
    shadow: attrs.includes(".shadow"),
    caption,
  };
}

/** 본문의 사진을 차례대로 찾는다. 코드 상자 안의 것은 사진이 아니다 */
export function findImages(source: string): FoundImage[] {
  const codes: [number, number][] = [];
  let start = 0;
  for (const { text, kind } of readLines(source)) {
    if (kind === "code") codes.push([start, start + text.length]);
    start += text.length + 1;
  }
  return [...source.matchAll(IMAGE)].flatMap((match) => {
    const [whole, alt, target, attrs = ""] = match;
    const from = match.index;
    if (codes.some(([head, tail]) => from >= head && from < tail)) return [];
    const end = from + whole.length;
    const caption = CAPTION.exec(source.slice(end));
    const before = source.slice(source.lastIndexOf("\n", from - 1) + 1, from);
    return [
      {
        from,
        to: end + (caption?.[0].length ?? 0),
        style: readStyle(alt, split(attrs), caption?.[1] ?? ""),
        raw: { alt, target, attrs, caption: caption?.[0] ?? "", indent: /^\s*$/.test(before) ? before : "" },
      },
    ];
  });
}

function writeAttributes(attrs: string, before: ImageStyle, after: ImageStyle) {
  let list = split(attrs);
  if (after.width !== before.width) {
    list = list.filter((attr) => !isSize(attr));
    if (after.width) list.unshift(`width="${Math.min(100, Math.max(MIN_WIDTH, after.width))}%"`);
  }
  const place = toPlaceAttribute(after);
  if (place !== toPlaceAttribute(before)) {
    // .normal 은 사진을 글자처럼 놓는 것이라 자리를 옮기는 것과 함께 쓸 수 없다
    list = list.filter((attr) => !isPlace(attr) && attr !== ".normal");
    if (place) list.push(place);
  }
  if (after.shadow !== before.shadow) {
    list = list.filter((attr) => attr !== ".shadow");
    if (after.shadow) list.push(".shadow");
  }
  if (list.join() === split(attrs).join()) return attrs;
  return list.length ? `{: ${list.join(" ")}}` : "";
}

const NOTHING: FoundImage["raw"] = { alt: "", target: "", attrs: "", caption: "", indent: "" };

/** 바꾸지 않은 부분은 원래 쓴 그대로 둔다 */
function write(raw: FoundImage["raw"], before: ImageStyle, after: ImageStyle) {
  const alt = after.alt === before.alt ? raw.alt : after.alt.replace(/[\\[\]]/g, "\\$&");
  const text = after.caption.trim();
  const caption = (after.place !== "center" && after.wraps) || !text ? "" : text === before.caption ? raw.caption : `\n${raw.indent}_${text}_`;
  return `![${alt}]${raw.target}${writeAttributes(raw.attrs, before, after)}${caption}`;
}

export const rewriteImage = ({ raw, style }: FoundImage, next: ImageStyle) => write(raw, style, next);

/** 빈칸이나 괄호가 든 주소는 문법이 중간에 끊긴다 */
const toTarget = (path: string) => `(${path.replace(/[\s()?#%<>]/g, (letter) => `%${letter.charCodeAt(0).toString(16).toUpperCase()}`)})`;

export const createImage = (path: string, style: ImageStyle) => write({ ...NOTHING, target: toTarget(path) }, PLAIN, style);

/** 미리보기에서 누른 사진이 본문의 몇 번째인지 알 수 있게, 그리는 동안만 글자 대신 쓰지 않는 기호로 번호를 달아 둔다 */
export const markImages = (source: string) =>
  findImages(source).reduceRight((text, { from }, index) => `${text.slice(0, from + 2)}\uE000${index}\uE001${text.slice(from + 2)}`, source);

export function readMark(alt = "") {
  const mark = /\uE000(\d+)\uE001/.exec(alt);
  return { index: mark?.[1], alt: removeMarks(alt) };
}

export const removeMarks = (text: string) => text.replace(/\uE000\d+\uE001/g, "");
