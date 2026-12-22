import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Next.js 가 만든 것과 Jekyll 쪽 코드는 검사하지 않는다
  globalIgnores([".next/**", "out/**", "public/**", "next-env.d.ts", "_posts/**", "_scripts/**", "_site/**", "assets/**", "login-worker/**"]),
]);

export default eslintConfig;
