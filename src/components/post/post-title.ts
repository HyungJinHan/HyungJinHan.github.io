import type { Post } from "@/lib/posts";

/** 목록과 글 머리에 쓰는 "[Data Structure] 트리 (Tree)" */
export const fullTitle = ({ categories, title }: Post) => `[${categories[1] ?? categories[0]}] ${title}`;
