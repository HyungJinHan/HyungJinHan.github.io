import type { Metadata } from "next";
import { absoluteUrl, site } from "@/config/site";
import { toKstIso } from "@/lib/posts/date";
import type { Post } from "@/lib/posts";

/** 지금 블로그(jekyll-seo-tag)가 글마다 설명의 곧은 따옴표를 굽은 따옴표로 바꾸던 것과 같게 둔다 */
const siteDescription = site.description.replace("'", "’").replace("...", "…");

type PageMeta = {
  path: string;
  title?: string;
  description?: string;
  image?: { path: string; alt: string };
  article?: { published: Date; modified: Date };
  previous?: string;
  next?: string;
};

export function pageMetadata({ path, title, description = siteDescription, image, article, previous, next }: PageMeta): Metadata {
  const url = absoluteUrl(path);
  const images = image && [{ url: absoluteUrl(image.path), alt: image.alt }];
  const social = { title: title ?? site.title, description, images };
  return {
    title: title ? `${title} | ${site.title}` : site.title,
    description,
    alternates: { canonical: url },
    pagination: { previous: previous && absoluteUrl(previous), next: next && absoluteUrl(next) },
    openGraph: {
      ...social,
      url,
      siteName: site.title,
      locale: site.locale,
      ...(article
        ? { type: "article", publishedTime: toKstIso(article.published), modifiedTime: toKstIso(article.modified) }
        : { type: "website" }),
    },
    twitter: { ...social, card: image ? "summary_large_image" : "summary" },
  };
}

export const postMetadata = (post: Post) =>
  pageMetadata({
    path: post.url,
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
  description: siteDescription,
  url: absoluteUrl("/"),
  sameAs: [site.links.github, site.links.linkedin].filter(Boolean),
};

export const postJsonLd = (post: Post) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.description,
  image: post.image && absoluteUrl(post.image.path),
  datePublished: toKstIso(post.date),
  dateModified: toKstIso(post.updatedAt ?? post.date),
  author: { "@type": "Person", name: site.author, url: site.links.github || undefined },
  mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(post.url) },
  url: absoluteUrl(post.url),
});
