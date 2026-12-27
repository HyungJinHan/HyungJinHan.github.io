import type { Piece } from "./scan";

/** 그림판 하나의 높이. 아주 긴 글은 브라우저가 만들 수 있는 크기를 넘어 여러 장으로 나눈다 */
export const TILE = 800;

/** 이 그림판에 걸치는 것을 그린다 */
export function paintTile(canvas: HTMLCanvasElement, index: number, pieces: Piece[], width: number, scale: number) {
  const ratio = window.devicePixelRatio;
  canvas.width = width * ratio;
  canvas.height = TILE * ratio;
  const pen = canvas.getContext("2d");
  if (!pen) return;
  pen.scale(ratio * scale, ratio * scale);
  pen.translate(0, (-index * TILE) / scale);
  pen.textBaseline = "middle";
  pen.imageSmoothingQuality = "high";
  let font = "";
  for (const piece of pieces) {
    const { x, y, height } = piece;
    pen.globalAlpha = 1;
    if (piece.kind === "text") {
      const next = `${piece.face[0]} ${piece.size}px ${piece.face[1]}`;
      if (next !== font) pen.font = font = next;
      pen.globalAlpha = 0.85;
      pen.fillStyle = piece.color;
      pen.fillText(piece.text, x, y + height / 2);
    } else if (piece.kind === "box") {
      pen.fillStyle = piece.color;
      pen.beginPath();
      pen.roundRect(x, y, piece.width, height, piece.radius);
      pen.fill();
    } else {
      paintImage(pen, piece);
    }
  }
}

function paintImage(pen: CanvasRenderingContext2D, { image, x, y, width, height, isCover, back, empty }: Extract<Piece, { kind: "image" }>) {
  const isReady = image.complete && image.naturalWidth > 0;
  pen.save();
  pen.beginPath();
  pen.roundRect(x, y, width, height, 6);
  pen.clip();
  pen.fillStyle = isReady ? back : empty;
  pen.fillRect(x, y, width, height);
  if (isReady) {
    const fit = (isCover ? Math.max : Math.min)(width / image.naturalWidth, height / image.naturalHeight);
    const w = image.naturalWidth * fit;
    const h = image.naturalHeight * fit;
    pen.drawImage(image, x + (width - w) / 2, y + (height - h) / 2, w, h);
  }
  pen.restore();
}

export const isInTile = ({ y, height }: Piece, index: number, scale: number) => (y + height) * scale > index * TILE && y * scale < (index + 1) * TILE;
