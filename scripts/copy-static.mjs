// 저장소 맨 위의 이미지와 확인 파일을 Next.js 가 내보내는 public/ 으로 옮긴다.
// 원본은 그대로 두므로 글은 지금처럼 assets/img 를 쓴다.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const files = [
  "assets/img",
  "ads.txt",
  "THIRD_PARTY_NOTICES.md",
  "google761ce7e3bcb1a1d4.html",
  "naver0fc121f9cdb0a3ec7525193ceef43a8c.html",
  "naver2eb4783208d6d785eb17e43ba1a55782.html",
];

rmSync("public", { recursive: true, force: true });
mkdirSync("public/assets", { recursive: true });
cpSync("src/static", "public", { recursive: true });
for (const file of files) cpSync(file, `public/${file}`, { recursive: true });

// 수식 모양과 글꼴. 수식이 있는 글에서만 불러온다
const katex = "node_modules/katex/dist";
cpSync(`${katex}/katex.min.css`, "public/katex/katex.min.css");
cpSync(`${katex}/fonts`, "public/katex/fonts", { recursive: true, filter: (path) => !/\.(ttf|woff)$/.test(path) });

// 댓글(giscus)은 다른 주소의 틀 안에 있어 블로그의 CSS 를 쓸 수 없다. 같은 색으로 된 파일을 따로 만들어 준다.
const palettes = readFileSync("src/app/theme.css", "utf8").matchAll(/^(?:\[data-color="(\w+)"\])?\[data-theme="(\w+)"\] (\{.+?^\})/gms);
const comments = readFileSync("src/app/comments.css", "utf8");
mkdirSync("public/comments", { recursive: true });
for (const [, color = "one", theme, values] of palettes) {
  const base = `@import url("https://giscus.app/themes/${theme}.css");\n`;
  writeFileSync(`public/comments/${color}-${theme}.css`, `${base}main ${values}\n${comments}`);
}
