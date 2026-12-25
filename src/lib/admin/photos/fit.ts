/** 정사각형 틀 안에 사진을 놓은 자리. zoom 1 은 틀을 꽉 채운 크기이고 x · y 는 틀의 너비를 1 로 본 치우침이다 */
export type Fit = { zoom: number; x: number; y: number };
export type PhotoSize = { width: number; height: number };

export const CENTER: Fit = { zoom: 1, x: 0, y: 0 };
export const MAX_ZOOM = 3;
/** 이만큼 가까워지면 가운데에 붙는다 */
const SNAP = 0.02;

/** 틀의 너비를 1 로 봤을 때 사진의 너비와 높이 */
export const drawnSize = ({ width, height }: PhotoSize, zoom: number) => {
  const short = Math.min(width, height);
  return { width: (width / short) * zoom, height: (height / short) * zoom };
};

/** 사진의 네 모서리까지 원 안에 들어오는 크기 */
export const minZoom = (size: PhotoSize) => {
  const { width, height } = drawnSize(size, 1);
  return 1 / Math.hypot(width, height);
};

const place = (value: number, drawn: number) => {
  // 큰 사진은 빈 곳이 생기지 않게, 작은 사진은 틀 밖으로 나가지 않게 한다
  const limit = Math.abs(drawn - 1) / 2;
  const kept = Math.min(limit, Math.max(-limit, value));
  return Math.abs(kept) < SNAP ? 0 : kept;
};

/** 크기와 자리를 쓸 수 있는 범위로 맞춘다 */
export function settleFit(fit: Fit, size: PhotoSize): Fit {
  const zoom = Math.min(MAX_ZOOM, Math.max(minZoom(size), fit.zoom));
  const drawn = drawnSize(size, zoom);
  return { zoom, x: place(fit.x, drawn.width), y: place(fit.y, drawn.height) };
}
