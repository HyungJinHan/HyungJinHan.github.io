"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { MarkdownIcon } from "@/components/icons";
import { usePaged } from "@/components/ui/more";
import { localize, type Translated } from "@/lib/posts/translation";

export type PostRow = Translated<{ url: string; title: string }> & { date: string; dateTime: string };

/** 글 목록. name 은 이 목록이 있는 화면의 주소 */
export function PostTable({ name, posts }: { name: string; posts: PostRow[] }) {
  const { i18n } = useTranslation();
  const { shown, more } = usePaged(posts, name);
  return (
    <>
      <ul className="-mt-2 divide-y border-b">
        {shown.map((post) => {
          const { url, title } = localize(post, i18n.language);
          return (
            <li key={post.url}>
              <Link
                href={url}
                prefetch={false}
                className="flex min-h-[64px] items-center gap-3 py-1.5 leading-[1.4] text-link transition-colors hover:bg-hover active:bg-selected lg:min-h-[42px] lg:px-2 lg:text-[15px]"
              >
                <MarkdownIcon size={11} />
                <span className="min-w-0 flex-1">{title}</span>
                <time dateTime={post.dateTime} className="shrink-0 text-[13px] text-text-dim">
                  {post.date}
                </time>
              </Link>
            </li>
          );
        })}
      </ul>
      {more}
    </>
  );
}
