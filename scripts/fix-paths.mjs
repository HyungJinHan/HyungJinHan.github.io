// 빌드가 끝난 out 을 다듬는다.
import { existsSync, globSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";

// 만들 주소가 없을 때 넣은 임시 화면 (src/lib/static-params.ts)
for (const path of globSync("out/**/__empty__*")) rmSync(path, { recursive: true, force: true });

// Next.js 는 제목의 ? # % 를 %3F 처럼 바꾼 이름으로 폴더를 만드는데, GitHub Pages 는 원래 글자로 된 폴더를 찾는다.
const ORIGINAL = { "%3F": "?", "%23": "#", "%25": "%" };

const folders = ["out/posts", ...globSync("out/{ko,en,ja}/posts")];
for (const folder of folders.filter((path) => existsSync(path))) {
  for (const name of readdirSync(folder)) {
    const original = name.replace(/%(?:3F|23|25)/g, (code) => ORIGINAL[code]);
    if (original !== name) renameSync(`${folder}/${name}`, `${folder}/${original}`);
  }
}

// 모든 화면을 기본 언어로 만들기 때문에, 번역한 글과 다른 언어의 첫 화면에는 그 언어를 적어 준다
for (const path of globSync(["out/{ko,en,ja}/index.html", "out/{ko,en,ja}/posts/*/index.html"])) {
  const language = path.replaceAll("\\", "/").split("/")[1];
  writeFileSync(path, readFileSync(path, "utf8").replace(/<html lang="[^"]*"/, `<html lang="${language}"`));
}
