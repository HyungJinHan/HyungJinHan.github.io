import Link from "next/link";
import type { Post } from "@/lib/posts";
import { formatDate } from "@/lib/posts/date";

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={post.url} prefetch={false}>
            {post.title}
          </Link>{" "}
          <time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time>
        </li>
      ))}
    </ul>
  );
}
