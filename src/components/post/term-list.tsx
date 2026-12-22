import Link from "next/link";
import type { Term } from "@/lib/posts";

export function TermList({ base, terms }: { base: string; terms: Term[] }) {
  return (
    <ul>
      {terms.map(({ name, slug, posts }) => (
        <li key={slug}>
          <Link href={`${base}/${encodeURI(slug)}/`} prefetch={false}>
            {name}
          </Link>{" "}
          {posts.length}
        </li>
      ))}
    </ul>
  );
}
