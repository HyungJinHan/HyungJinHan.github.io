import "server-only";

import type { Post } from "@/lib/posts";
import { renderKramdown } from "./kramdown/render";

export const renderPost = (post: Post) => renderKramdown(post.markdown);
