import "server-only";

import { createHash } from "node:crypto";

/** GitHub 이 파일 내용으로 만드는 지문과 같은 값 */
export const blobSha = (content: Buffer) => createHash("sha1").update(`blob ${content.length}\0`).update(content).digest("hex");
