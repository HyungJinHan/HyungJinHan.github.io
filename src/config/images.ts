/** 배포할 때 만드는 가벼운 사본의 너비. 원본보다 큰 사본은 만들지 않는다 */
const WIDTHS = [480, 960, 1600];

export const copyWidths = (original: number) => [
  ...WIDTHS.filter((width) => width < original),
  ...(original <= WIDTHS.at(-1)! ? [original] : []),
];

/** /assets/img/a.png → /images/img/a.png-480.webp */
export const copyPath = (src: string, width: number) => `${src.replace(/^\/assets\//, "/images/")}-${width}.webp`;
