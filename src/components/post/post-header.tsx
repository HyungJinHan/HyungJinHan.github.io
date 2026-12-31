import Link from "next/link";
import { Icon } from "@/components/icons";
import { OnWhite } from "@/components/ui/on-white";
import { T } from "@/components/ui/t";
import { withBase } from "@/config/base-path";
import { features, site } from "@/config/site";
import { t } from "@/lib/i18n";
import { getImageSize, getImageSources, getStill } from "@/lib/markdown/image";
import type { Post } from "@/lib/posts";
import { formatDate, toKstIso } from "@/lib/posts/date";
import { categoryPath } from "@/lib/posts/paths";
import { slugify } from "@/lib/posts/slug";
import { PARTS, type PartName } from "@/lib/posts/example";
import { originalPath } from "@/lib/posts/translation";
import { cn } from "@/lib/utils";
import { Name } from "./name";

/** 조회 수는 블로그 주소와 글 주소로 쌓인다. 번역은 원본과 함께 센다. 둘 중 하나가 바뀌면 처음부터 다시 세므로, 예전 주소를 적어 두면 그 주소로 이어서 센다 */
const viewBadge = (post: Pick<Post, "url">) =>
  `https://myhits.vercel.app/api/hit/${slugify(features.viewCounterUrl || site.url)}${encodeURIComponent(slugify(decodeURI(originalPath(post.url))))}?color=blue&label=${encodeURIComponent("\u00a0VIEW\u00a0")}&size=medium`;

type PostHeaderProps = {
  post: Pick<Post, "url" | "title" | "description" | "categories" | "date" | "updatedAt" | "author" | "image">;
  minutes: number;
  /** 설명 글에 넣는 예시. 없는 글이라 누를 수 없고, 자리마다 번호가 붙는다 */
  isExample?: boolean;
};

const CATEGORY = "inline-flex items-center gap-2 text-[17px] text-link lg:text-lg";

export function PostHeader({ post, minutes, isExample }: PostHeaderProps) {
  const Title = isExample ? "p" : "h1";
  const part = (name: PartName) => (isExample ? { "data-part": PARTS[name] } : undefined);
  const category = (
    <>
      <Icon name="folder" size={20} />
      <Name of={post.categories} />
    </>
  );
  const size = post.image && getImageSize(post.image.path);
  const still = post.image && getStill(post.image.path);
  const published = formatDate(post.date);
  const updated = post.updatedAt && formatDate(post.updatedAt);
  return (
    <header className="pb-1">
      <Title {...part("title")} className="mb-3.5 text-2xl leading-[1.3] font-bold text-heading lg:mb-5 lg:text-[32px]">
        [<Name of={post.categories[1] ?? post.categories[0]} />] {post.title}
      </Title>
      {isExample ? (
        <span {...part("categories")} className={CATEGORY}>
          {category}
        </span>
      ) : (
        <Link href={categoryPath(post.categories.at(-1)!)} className={cn(CATEGORY, "hover:underline")}>
          {category}
        </Link>
      )}
      <p {...part("description")} className="mt-2 mb-3 text-[17px] text-heading">{post.description}</p>
      <div {...part("date")} className="mb-4 flex flex-wrap items-center gap-x-1.5 gap-y-2 text-sm text-text-dim">
        <span>
          <T k="게시 <time>{{date}}</time>" values={{ date: published }} parts={{ time: { as: "time", dateTime: toKstIso(post.date), className: "font-bold" } }} />
        </span>
        {post.updatedAt && updated !== published && (
          <span>
            · <T k="업데이트 <time>{{date}}</time>" values={{ date: updated! }} parts={{ time: { as: "time", dateTime: toKstIso(post.updatedAt), className: "font-bold" } }} />
          </span>
        )}
        {features.viewCounter && !isExample && <img src={viewBadge(post)} alt={t("조회 수")} height={20} className="ml-auto h-5" />}
      </div>
      {post.image && (
        <div {...part("image")}>
          {/* 그림이 뜨기 전에도 자리를 잡아 두어, 늦게 떠도 본문이 밀리지 않는다 */}
          <OnWhite
            as="picture"
            style={size ? { aspectRatio: size.width / size.height, width: `min(100%, ${size.width}px, var(--cover) * ${size.width / size.height})` } : undefined}
            className="mx-auto block w-fit max-w-full rounded-md [--cover:200px] lg:[--cover:340px]"
          >
            {still && <source media="(prefers-reduced-motion: reduce)" srcSet={still} />}
            <img
              src={withBase(post.image.path)}
              alt={post.image.alt}
              {...size}
              {...getImageSources(post.image.path)}
              fetchPriority={isExample ? undefined : "high"}
              loading={isExample ? "lazy" : undefined}
              className={size ? "size-full" : "h-auto max-h-(--cover) w-auto max-w-full"}
            />
          </OnWhite>
        </div>
      )}
      <div className="mt-4 flex justify-between text-sm text-text-dim">
        <span>
          By{" "}
          {site.authorUrl && !post.author && !isExample ? (
            <a href={site.authorUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-text hover:underline">
              {site.author}
            </a>
          ) : (
            <b className="text-text">{post.author ?? site.author}</b>
          )}
        </span>
        <span>
          <T k="약 <b>{{count}}분</b> 소요" values={{ count: minutes }} parts={{ b: { as: "b" } }} />
        </span>
      </div>
    </header>
  );
}
