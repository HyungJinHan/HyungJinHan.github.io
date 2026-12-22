import Link from "next/link";
import { Icon } from "@/components/icons";
import { site } from "@/config/site";
import { getImageSize, getImageSources } from "@/lib/markdown/image";
import type { Post } from "@/lib/posts";
import { formatDate, toKstIso } from "@/lib/posts/date";
import { categoryPath } from "@/lib/posts/paths";
import { slugify } from "@/lib/posts/slug";
import { fullTitle } from "./post-title";

/** 조회 수는 예전 주소로 쌓여 있다. 도메인이 바뀌어도 그대로 써야 숫자가 이어진다 */
const viewBadge = (post: Post) =>
  `https://myhits.vercel.app/api/hit/${slugify("https://hyungjinhan.github.io")}${encodeURIComponent(slugify(decodeURI(post.url)))}?color=blue&label=${encodeURIComponent("\u00a0VIEW\u00a0")}&size=medium`;

export function PostHeader({ post, minutes }: { post: Post; minutes: number }) {
  const published = formatDate(post.date);
  const updated = post.updatedAt && formatDate(post.updatedAt);
  return (
    <header className="pb-1">
      <h1 className="mb-3.5 text-2xl leading-[1.3] font-bold text-heading lg:mb-5 lg:text-[32px]">{fullTitle(post)}</h1>
      <Link
        href={categoryPath(post.categories.at(-1)!)}
        className="inline-flex items-center gap-2 text-[17px] text-link hover:underline lg:text-lg"
      >
        <Icon name="folder" size={20} />
        {post.categories.join(" / ")}
      </Link>
      <p className="mt-2 mb-3 text-[17px] text-heading">{post.description}</p>
      <div className="mb-4 flex flex-wrap items-center gap-x-1.5 gap-y-2 text-sm text-text-dim">
        <span>
          게시 <time dateTime={toKstIso(post.date)} className="font-bold">{published}</time>
        </span>
        {post.updatedAt && updated !== published && (
          <span>
            · 업데이트 <time dateTime={toKstIso(post.updatedAt)} className="font-bold">{updated}</time>
          </span>
        )}
        <img src={viewBadge(post)} alt="조회 수" height={20} className="ml-auto h-5" />
      </div>
      {post.image && (
        <img
          src={post.image.path}
          alt={post.image.alt}
          {...getImageSize(post.image.path)}
          {...getImageSources(post.image.path)}
          fetchPriority="high"
          className="h-[200px] w-full rounded-md bg-white object-contain lg:h-[340px]"
        />
      )}
      <div className="mt-4 flex justify-between text-sm text-text-dim">
        <span>
          By{" "}
          {site.links.github ? (
            <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="font-bold text-text hover:underline">
              {site.author}
            </a>
          ) : (
            <b className="text-text">{site.author}</b>
          )}
        </span>
        <span>
          약 <b>{minutes}분</b> 소요
        </span>
      </div>
    </header>
  );
}
