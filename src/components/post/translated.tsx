"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { localize, type PostText as Text, type Translated } from "@/lib/posts/translation";

type LocalizedLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { post: Translated<Text> };

/** 고른 언어의 글로 가는 링크 */
export function PostLink({ post, ...props }: LocalizedLinkProps) {
  const { i18n } = useTranslation();
  return <Link href={localize(post, i18n.language).url} {...props} />;
}

/** 미리 만들어 두는 화면에 넣는 글 제목이나 설명. 방문자가 언어를 바꾸면 이 자리만 바뀐다 */
export function PostText({ post, field = "title" }: { post: Translated<Text>; field?: "title" | "description" }) {
  const { i18n } = useTranslation();
  return localize(post, i18n.language)[field];
}

/** 글 몇 개의 제목을 이어 적는다. rest 는 적지 않은 글의 수 */
export function PostTitles({ posts, rest = 0 }: { posts: Translated<Text>[]; rest?: number }) {
  const { t, i18n } = useTranslation();
  const titles = posts.map((post) => localize(post, i18n.language).title).join(", ");
  return rest > 0 ? t("{{titles}} 외 {{count}}개", { titles, count: rest }) : titles;
}
