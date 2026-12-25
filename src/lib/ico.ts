const HEAD = 6;
const ENTRY = 16;

/** PNG 여러 장을 favicon.ico 하나로 묶는다. 앞에는 장마다 크기와 자리를 적은 표가 온다 */
export function toIco(images: { size: number; png: Buffer }[]) {
  const table = Buffer.alloc(HEAD + ENTRY * images.length);
  table.writeUInt16LE(1, 2); // 아이콘
  table.writeUInt16LE(images.length, 4);
  let offset = table.length;
  images.forEach(({ size, png }, index) => {
    const at = HEAD + ENTRY * index;
    table.writeUInt8(size, at);
    table.writeUInt8(size, at + 1);
    table.writeUInt16LE(1, at + 4);
    table.writeUInt16LE(32, at + 6); // 점 하나의 비트 수
    table.writeUInt32LE(png.length, at + 8);
    table.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([table, ...images.map(({ png }) => png)]);
}
