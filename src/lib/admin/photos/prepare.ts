import { t } from "@/lib/i18n";
import { CENTER, type Fit } from "./fit";

/** 올릴 수 있게 다듬은 사진 */
export type PreparedPhoto = { blob: Blob; extension: string; width: number; height: number; detail: string };

/** 사진을 쓸 수 없는 까닭. 그대로 화면에 보인다 */
export class PhotoError extends Error {}

const MAX_SIZE = 10 * 1024 * 1024;
const MAX_WIDTH = 1600;
const EXTENSIONS: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
export const ACCEPT = Object.keys(EXTENSIONS).join(",");

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))}KB` : `${(bytes / 1024 / 1024).toFixed(1)}MB`;

const PNG_HEAD = 8;
/** 글자 정보와 위치 정보가 들어가는 칸 */
const PNG_EXTRA = new Set(["eXIf", "tEXt", "zTXt", "iTXt", "tIME"]);

/** PNG 를 이루는 칸들. 칸은 길이 4, 이름 4, 내용, 확인 값 4 바이트다 */
function* readChunks(bytes: Uint8Array<ArrayBuffer>) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let at = PNG_HEAD; at + 12 <= bytes.length; ) {
    const end = at + 12 + view.getUint32(at);
    yield { name: String.fromCharCode(...bytes.subarray(at + 4, at + 8)), data: bytes.subarray(at, end) };
    at = end;
  }
}

/** 그림은 그대로 두고 덧붙은 정보만 뺀다 */
export const stripPng = (bytes: Uint8Array<ArrayBuffer>) => [
  bytes.subarray(0, PNG_HEAD),
  ...[...readChunks(bytes)].filter(({ name }) => !PNG_EXTRA.has(name)).map(({ data }) => data),
];

/** 다시 그리면 첫 장면만 남는 사진 */
export function isAnimated(type: string, bytes: Uint8Array<ArrayBuffer>) {
  if (type === "image/png") return [...readChunks(bytes)].some(({ name }) => name === "acTL");
  return type === "image/webp" && String.fromCharCode(...bytes.subarray(12, 16)) === "VP8X" && (bytes[20] & 2) !== 0;
}

type Drawing = { type: string; width: number; height: number };

async function redraw({ type, width, height }: Drawing, draw: (pen: CanvasRenderingContext2D) => void) {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const pen = canvas.getContext("2d");
  if (!pen) throw new PhotoError(t("이 브라우저에서 사진을 줄일 수 없습니다."));
  pen.imageSmoothingQuality = "high";
  draw(pen);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.88));
  if (!blob) throw new PhotoError(t("사진이 너무 커서 줄이지 못했습니다."));
  return blob;
}

async function openPhoto(file: File) {
  if (file.type.startsWith("video/")) throw new PhotoError(t("동영상은 올릴 수 없습니다. 유튜브에 올린 뒤 «유튜브» 탭에서 넣어 주세요."));
  if (!EXTENSIONS[file.type]) throw new PhotoError(t("PNG · JPG · WebP · GIF 사진만 올릴 수 있습니다."));
  if (file.size > MAX_SIZE) throw new PhotoError(t("{{size}}입니다. 10MB까지 올릴 수 있습니다.", { size: formatSize(file.size) }));
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (isAnimated(file.type, bytes)) throw new PhotoError(t("움직이는 사진은 GIF만 올릴 수 있습니다."));
  const image = await createImageBitmap(file).catch(() => {
    throw new PhotoError(t("사진을 열 수 없습니다. 파일이 깨졌는지 확인해 주세요."));
  });
  return { bytes, image };
}

/** 큰 사진은 줄이고, 저장소가 공개라 촬영 위치 같은 정보는 지운다. 움직이는 GIF 는 그대로 둔다 */
export async function preparePhoto(file: File, maxWidth = MAX_WIDTH): Promise<PreparedPhoto> {
  const { bytes, image } = await openPhoto(file);
  try {
    const scale = file.type === "image/gif" ? 1 : Math.min(1, maxWidth / image.width);
    const width = Math.round(image.width * scale);
    const height = Math.max(1, Math.round(image.height * scale));
    const keep = file.type === "image/gif" ? file : file.type === "image/png" && scale === 1 ? new Blob(stripPng(bytes), { type: file.type }) : null;
    const blob = keep ?? (await redraw({ type: file.type, width, height }, (pen) => pen.drawImage(image, 0, 0, width, height)));
    const sizes = [formatSize(file.size), formatSize(blob.size)];
    const size = `${width}×${height}`;
    return {
      blob,
      // 사파리는 WebP 로 저장하지 못하고 PNG 로 준다
      extension: EXTENSIONS[blob.type],
      width,
      height,
      detail: `${[...new Set(sizes)].join(" → ")} · ${scale < 1 ? `${image.width}×${image.height} → ` : ""}${size}`,
    };
  } finally {
    image.close();
  }
}

/** 쓸 수 있는 사진인지 보고 크기를 알려 준다 */
export async function measurePhoto(file: File) {
  const { image } = await openPhoto(file);
  const { width, height } = image;
  image.close();
  return { width, height };
}

/** 정사각형 틀에 놓인 모습 그대로 자른다. 사진이 닿지 않은 곳은 비워 둔다 */
export const fitPhoto = (file: File, size: number, fit: Fit) =>
  cropPhoto(file, { type: file.type, width: size, height: size }, fit);

/** 정해진 크기를 꽉 채우도록 자른다. 자리를 정하지 않으면 가운데를 남긴다 */
export async function cropPhoto(file: File, shape: Drawing, { zoom, x, y } = CENTER): Promise<PreparedPhoto> {
  const { image } = await openPhoto(file);
  try {
    const { type, width, height } = shape;
    const scale = Math.max(width / image.width, height / image.height) * zoom;
    const [drawnWidth, drawnHeight] = [image.width * scale, image.height * scale];
    const blob = await redraw(shape, (pen) => {
      // JPG 에는 투명한 곳이 없어 검게 나온다
      if (type === "image/jpeg") {
        pen.fillStyle = "#fff";
        pen.fillRect(0, 0, width, height);
      }
      pen.drawImage(image, (width - drawnWidth) / 2 + x * width, (height - drawnHeight) / 2 + y * height, drawnWidth, drawnHeight);
    });
    return { blob, extension: EXTENSIONS[blob.type], width, height, detail: `${formatSize(file.size)} → ${formatSize(blob.size)} · ${width}×${height}` };
  } finally {
    image.close();
  }
}
