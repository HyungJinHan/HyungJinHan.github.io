import { CategoryGroup, type CategoryItem } from "@/components/section/category-group";
import { SectionPage } from "@/components/section/section-page";
import { t } from "@/lib/i18n";
import { getExplorer } from "@/lib/posts/explorer";
import type { ExplorerFolder, ExplorerPost } from "@/lib/posts/explorer-tree";
import { categoryPath } from "@/lib/posts/paths";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/categories/", title: t("카테고리") });

/** 한 줄에 다 보이지 않으므로 제목은 최근 글 몇 개만 넣는다 */
const SUMMARY_LIMIT = 4;

export default function CategoriesPage() {
  return (
    <SectionPage href="/categories/">
      {getExplorer().map(({ name, count, folders, posts }) => (
        <CategoryGroup key={name} name={name} count={count} items={[...folders.map(toFolder), ...posts.map(toPost)]} />
      ))}
    </SectionPage>
  );
}

const toTitle = ({ title, url, translations }: ExplorerPost) => ({ title, url, translations });

const allPosts = ({ folders, posts }: ExplorerFolder): ExplorerPost[] => [...posts, ...folders.flatMap(allPosts)];

function toFolder(folder: ExplorerFolder): CategoryItem {
  const { name, count } = folder;
  const latest = allPosts(folder)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, SUMMARY_LIMIT);
  return {
    type: "folder",
    href: categoryPath(name),
    name,
    count,
    latest: latest.map(toTitle),
    date: latest[0].date,
  };
}

const toPost = (post: ExplorerPost): CategoryItem => ({ type: "post", post: toTitle(post), date: post.date });
