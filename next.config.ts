import type { NextConfig } from "next";
import "./scripts/read-deployment"; // 아래의 설정 파일들이 이 값을 읽으므로 먼저 불러온다
import { isConnected } from "./src/config/admin";
import { basePath } from "./src/config/base-path";
import { site } from "./src/config/site";
import { isTemplateSite } from "./src/config/template";

const isDevelopment = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_REPOSITORY: process.env.NEXT_PUBLIC_REPOSITORY,
    // 글 관리를 체험하는 곳 (src/lib/admin/demo.ts)
    NEXT_PUBLIC_DEMO: isDevelopment ? "local" : isTemplateSite && !isConnected ? "site" : "",
  },
  // 개발 서버는 이 설정이 있으면 한글 주소의 글을 없는 글로 보고 오류를 낸다. 빌드할 때만 켠다
  output: isDevelopment ? undefined : "export",
  // 이름이 .dev.ts 로 끝나는 파일은 개발 서버에서만 주소가 된다. 배포하는 파일에는 들어가지 않는다
  // .site.tsx 와 .site.ts 는 템플릿을 설명하는 사이트에만 있는 화면이다. 이 템플릿으로 만든 블로그에는 들어가지 않는다
  pageExtensions: [...(isDevelopment ? ["dev.ts"] : []), ...(isTemplateSite ? ["site.tsx", "site.ts"] : []), "tsx", "ts"],
  agentRules: false, // 개발 모드가 AGENTS.md 를 만들지 않게 한다
  // GitHub Pages 에서 /posts/observer/ 주소가 그대로 열리도록 폴더마다 index.html 을 만든다
  trailingSlash: true,
  // 연결이 끊기면 하려던 이동을 붙잡아 두었다가 다시 연결되면 이어서 간다
  experimental: { globalNotFound: true, useOffline: true, agentUpgrade: false },
  devIndicators: false, // 개발할 때 화면 구석에 뜨는 Next.js 버튼을 숨긴다
  images: { unoptimized: true },
  turbopack: {
    root: import.meta.dirname,
    // 처음부터 쓰는 언어의 문구만 화면과 함께 싣는다
    resolveAlias: { "@/locales/default": `./src/locales/${site.languages[0]}.json` },
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
