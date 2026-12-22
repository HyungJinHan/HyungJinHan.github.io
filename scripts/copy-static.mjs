// 저장소 맨 위의 이미지와 확인 파일을 Next.js 가 내보내는 public/ 으로 옮긴다.
// 원본은 그대로 두므로 글과 노션 가져오기는 지금처럼 assets/img 를 쓴다.
import { cpSync, mkdirSync, rmSync } from "node:fs";

const files = [
  "assets/img",
  "ads.txt",
  "google761ce7e3bcb1a1d4.html",
  "naver2eb4783208d6d785eb17e43ba1a55782.html",
];

rmSync("public", { recursive: true, force: true });
mkdirSync("public/assets", { recursive: true });
cpSync("src/static", "public", { recursive: true });
for (const file of files) cpSync(file, `public/${file}`, { recursive: true });
