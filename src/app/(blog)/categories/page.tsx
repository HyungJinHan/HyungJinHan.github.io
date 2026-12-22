import { CategoryGroup, type CategoryItem } from "@/components/section/category-group";
import { SectionPage } from "@/components/section/section-page";
import { getExplorer } from "@/lib/posts/explorer";
import type { ExplorerFolder, ExplorerPost } from "@/lib/posts/explorer-tree";
import { categoryPath } from "@/lib/posts/paths";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/categories/", title: "Categories" });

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

function toFolder({ name, count, posts }: ExplorerFolder): CategoryItem {
  const latest = posts.slice(-SUMMARY_LIMIT).reverse();
  return {
    type: "folder",
    href: categoryPath(name),
    name,
    count,
    summary: latest.map(({ title }) => title).join(", "),
    date: latest[0].date,
  };
}

const toPost = ({ title, url, date }: ExplorerPost): CategoryItem => ({ type: "post", href: url, name: title, date });
