// Next.js 는 제목의 ? # % 를 %3F 처럼 바꾼 이름으로 폴더를 만드는데, GitHub Pages 는 원래 글자로 된 폴더를 찾는다.
import { readdirSync, renameSync } from "node:fs";

const ORIGINAL = { "%3F": "?", "%23": "#", "%25": "%" };

for (const name of readdirSync("out/posts")) {
  const original = name.replace(/%(?:3F|23|25)/g, (code) => ORIGINAL[code]);
  if (original !== name) renameSync(`out/posts/${name}`, `out/posts/${original}`);
}
