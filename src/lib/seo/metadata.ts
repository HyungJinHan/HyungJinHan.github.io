import type { Metadata } from "next";
import { absoluteUrl, site } from "@/config/site";
import { defaultLanguage } from "@/lib/i18n";
import { LANGUAGES, type Language } from "@/lib/languages";
import { toKstIso } from "@/lib/posts/date";
import { getPostUrls, type Post } from "@/lib/posts";

type PageMeta = {
  path: string;
  title?: string;
  /** 창과 검색 결과에만 쓰는 제목. 공유 미리보기는 title 을 쓴다 */
  windowTitle?: string;
  description?: string;
  image?: { path: string; alt: string };
  article?: { published: Date; modified: Date };
  previous?: string;
  next?: string;
  language?: Language;
  /** 같은 글의 언어마다 다른 주소 */
  urls?: Partial<Record<Language, string>>;
};

/** 검색 엔진에 같은 글의 다른 언어를 알린다. 맞는 언어가 없는 사람에게는 원본을 보인다 */
const toAlternates = (urls: Partial<Record<Language, string>>) => ({
  ...Object.fromEntries(Object.entries(urls).map(([language, path]) => [language, absoluteUrl(path)])),
  "x-default": absoluteUrl(urls[defaultLanguage]!),
});

export function pageMetadata({ path, title, windowTitle, description = site.description, image, article, previous, next, language = defaultLanguage, urls }: PageMeta): Metadata {
  const url = absoluteUrl(path);
  const { path: src, ...size } = image ?? { ...site.shareImage, alt: site.title };
  const images = [{ url: absoluteUrl(src), ...size }];
  const social = { title: title ?? site.title, description, images };
  return {
    title: windowTitle ?? (title ? `${title} | ${site.title}` : site.title),
    description,
    alternates: { canonical: url, languages: urls && toAlternates(urls) },
    pagination: { previous: previous && absoluteUrl(previous), next: next && absoluteUrl(next) },
    openGraph: {
      ...social,
      url,
      siteName: site.title,
      locale: LANGUAGES[language].locale,
      ...(article
        ? { type: "article", publishedTime: toKstIso(article.published), modifiedTime: toKstIso(article.modified) }
        : { type: "website" }),
    },
    twitter: { ...social, card: "summary_large_image" },
  };
}

export const postMetadata = (post: Post) =>
  pageMetadata({
    path: post.url,
    language: post.language,
    urls: getPostUrls(post),
    title: post.title,
    description: post.description,
    image: post.image,
    article: { published: post.date, modified: post.updatedAt ?? post.date },
  });

export const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.author,
  headline: site.title,
  description: site.description,
  url: absoluteUrl("/"),
  sameAs: site.links.map(({ url }) => url),
};

export const postJsonLd = (post: Post) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.description,
  image: post.image && absoluteUrl(post.image.path),
  inLanguage: LANGUAGES[post.language].tag,
  datePublished: toKstIso(post.date),
  dateModified: toKstIso(post.updatedAt ?? post.date),
  author: { "@type": "Person", ...(post.author ? { name: post.author } : { name: site.author, url: site.authorUrl }) },
  mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(post.url) },
  url: absoluteUrl(post.url),
});
