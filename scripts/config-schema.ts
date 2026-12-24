/** 설정 파일의 설명과 자동 완성을 만든다: npm run config:schema. src/config/schema.ts 를 고친 뒤에 실행한다 */
import { writeFileSync } from "node:fs";
import { toJsonSchema } from "../src/config/json-schema";

writeFileSync("src/config/schema.json", toJsonSchema());
