import { z } from "@/lib/zod";
import { configSchema } from "./schema";

/** VS Code 가 blog.config.json 을 열 때 읽는 파일의 내용 */
export const toJsonSchema = () => `${JSON.stringify(z.toJSONSchema(configSchema), null, 2)}\n`;
