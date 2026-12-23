import "server-only";

import { createHash } from "node:crypto";
import type { Post } from ".";

/** 읽는 사람에게 보이는 내용이 바뀌면 달라지는 짧은 값 */
export const postVersion = ({ title, description, categories, tags, image, markdown }: Post) =>
  createHash("sha256")
    .update(JSON.stringify([title, description, categories, tags, image, markdown]))
    .digest("hex")
    .slice(0, 8);
