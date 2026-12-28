import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 정적 사이트라 Next.js 이미지 최적화를 쓸 수 없다
  { rules: { "@next/next/no-img-element": "off" } },
  // zod 를 바로 가져오면 글 관리 화면이 막는 일을 할 수 있다 (src/lib/zod.ts)
  { rules: { "no-restricted-imports": ["error", { name: "zod", message: "@/lib/zod 에서 가져옵니다." }] } },
  { files: ["src/lib/zod.ts"], rules: { "no-restricted-imports": "off" } },
  // 효과가 돌려준 값은 정리할 때 함수로 부른다. 브라우저에 따라 scrollTo 같은 것이 값을 돌려주면 화면이 멈추므로, 돌려줄 때는 return 을 적는다
  {
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: "CallExpression[callee.name=/^use(Layout|Insertion)?Effect$/] > ArrowFunctionExpression[expression=true][body.type!='ArrowFunctionExpression']", message: "useEffect 안의 함수는 중괄호로 감쌉니다." },
      ],
    },
  },
  // Next.js 가 만든 것과 Jekyll 쪽 코드는 검사하지 않는다
  globalIgnores([".next/**", "out/**", "public/**", "next-env.d.ts", "_posts/**", "_site/**", "assets/**", "login-worker/**", "contact-worker/**"]),
]);

export default eslintConfig;
