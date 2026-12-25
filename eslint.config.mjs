import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 정적 사이트라 Next.js 이미지 최적화를 쓸 수 없다
  { rules: { "@next/next/no-img-element": "off" } },
  // Next.js 가 만든 것과 Jekyll 쪽 코드는 검사하지 않는다
  globalIgnores([".next/**", "out/**", "public/**", "next-env.d.ts", "_posts/**", "_site/**", "assets/**", "login-worker/**", "contact-worker/**"]),
]);

export default eslintConfig;
