/** 배포할 때 만드는 가벼운 사본의 너비. 원본보다 큰 사본은 만들지 않는다 */
const WIDTHS = [480, 960, 1600];

export const copyWidths = (original: number) => [
  ...WIDTHS.filter((width) => width < original),
  ...(original <= WIDTHS.at(-1)! ? [original] : []),
];

export const isGif = (src: string) => /\.gif$/i.test(src);

/** 목록에 두는 GIF 의 멈춘 그림은 하나면 된다 */
export const stillWidth = (original: number) => Math.min(WIDTHS[0], original);

/** /assets/img/a.png → /images/img/a.png-480.webp */
export const copyPath = (src: string, width: number) => `${src.replace(/^\/assets\//, "/images/")}-${width}.webp`;
