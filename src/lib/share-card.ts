/** 메신저가 보여 주는 그림의 크기 */
export const SHARE_SIZE = { width: 1200, height: 630 };
/** 자동으로 만든 공유 그림의 주소 (app/share.png) */
export const SHARE_PATH = "/share.png";
/** 올린 아이콘 하나로 나머지 크기를 만든다 (scripts/make-icons.ts) */
export const ICON_SIZE = 512;

export type ShareCard = { title: string; name: string; job: string; tagline: string; host: string };

/** 줄 번호와 프로필 사진을 뺀 자리 */
const LINE_WIDTH = 700;
const LARGEST = 44;
const SMALLEST = 26;

/** 글자 크기를 1 로 볼 때의 폭. 영문은 폭이 같은 글꼴이다 */
const measure = (text: string) => Array.from(text).reduce((width, character) => width + (/[\u0020-\u024f]/.test(character) ? 0.6 : 1), 0);

/** 코드처럼 보이는 줄. 정보에 적지 않은 것은 뺀다 */
export function toCardLines({ title, name, job, tagline }: ShareCard) {
  const facts = [
    { key: "blog", value: title },
    { key: "author", value: name },
    { key: "job", value: job },
  ].filter(({ value }) => value.trim());
  const lines = tagline.trim() ? [...facts, { key: "", value: "" }, { key: "#", value: tagline }] : facts;
  const longest = Math.max(1, ...lines.map(({ key, value }) => measure(`${key}: ${value}`)));
  return { lines, size: Math.round(Math.min(LARGEST, Math.max(SMALLEST, LINE_WIDTH / longest))) };
}
