// 이미지와 src/static 의 파일을 Next.js 가 내보내는 public/ 으로 옮긴다. 검색 엔진 확인 파일은 src/static 에 넣는다.
// 원본은 그대로 두므로 글은 지금처럼 assets/img 를 쓴다.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const files = ["assets/img", "THIRD_PARTY_NOTICES.md"];

rmSync("public", { recursive: true, force: true });
mkdirSync("public/assets", { recursive: true });
cpSync("src/static", "public", { recursive: true });
for (const file of files) cpSync(file, `public/${file}`, { recursive: true });

// 애드센스 번호를 적었으면 ads.txt 를 만든다. src/static 에 직접 넣은 것이 있으면 빠진 줄만 더한다
const { adsenseClient } = JSON.parse(readFileSync("blog.config.json", "utf8")).features;
if (adsenseClient) {
  const publisher = adsenseClient.replace("ca-", "");
  const written = existsSync("public/ads.txt") ? readFileSync("public/ads.txt", "utf8").trimEnd() : "";
  if (!written.includes(publisher)) writeFileSync("public/ads.txt", `${written && `${written}\n`}google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`);
}

// 수식 모양과 글꼴. 수식이 있는 글에서만 불러온다
const katex = "node_modules/katex/dist";
cpSync(`${katex}/katex.min.css`, "public/katex/katex.min.css");
cpSync(`${katex}/fonts`, "public/katex/fonts", { recursive: true, filter: (path) => !/\.(ttf|woff)$/.test(path) });

// 댓글(giscus)은 다른 주소의 틀 안에 있어 블로그의 CSS 를 쓸 수 없다. 같은 색으로 된 파일을 따로 만들어 준다.
const palettes = readFileSync("src/app/theme.css", "utf8").matchAll(/^(?:\[data-color="(\w+)"\])?\[data-theme="(\w+)"\] (\{.+?^\})/gms);
const comments = readFileSync("src/app/comments.css", "utf8");
mkdirSync("public/comments", { recursive: true });
for (const weight of [400, 700]) {
  const font = `jetbrains-mono-latin-${weight}-normal.woff2`;
  cpSync(`node_modules/@fontsource/jetbrains-mono/files/${font}`, `public/comments/${font}`);
}
for (const [, color = "one", theme, values] of palettes) {
  const base = `@import url("https://giscus.app/themes/${theme}.css");\n`;
  writeFileSync(`public/comments/${color}-${theme}.css`, `${base}main ${values}\n${comments}`);
}
