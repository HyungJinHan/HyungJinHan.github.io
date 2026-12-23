import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 개발 서버는 이 설정이 있으면 한글 주소의 글을 없는 글로 보고 오류를 낸다. 빌드할 때만 켠다
  output: process.env.NODE_ENV === "development" ? undefined : "export",
  // 이름이 .dev.ts 로 끝나는 파일은 개발 서버에서만 주소가 된다. 배포하는 파일에는 들어가지 않는다
  pageExtensions: process.env.NODE_ENV === "development" ? ["dev.ts", "tsx", "ts"] : ["tsx", "ts"],
  agentRules: false, // 개발 모드가 AGENTS.md 를 만들지 않게 한다
  // GitHub Pages 에서 /posts/observer/ 주소가 그대로 열리도록 폴더마다 index.html 을 만든다
  trailingSlash: true,
  // 연결이 끊기면 하려던 이동을 붙잡아 두었다가 다시 연결되면 이어서 간다
  experimental: { globalNotFound: true, useOffline: true, agentUpgrade: false },
  devIndicators: false, // 개발할 때 화면 구석에 뜨는 Next.js 버튼을 숨긴다
  images: { unoptimized: true },
  turbopack: {
    root: import.meta.dirname,
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
