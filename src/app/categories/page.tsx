import { CategoryCard } from "@/components/section/category-card";
import { SectionPage } from "@/components/section/section-page";
import { getExplorer } from "@/lib/posts/explorer";
import { categoryPath } from "@/lib/posts/paths";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/categories/", title: "Categories" });

export default function CategoriesPage() {
  return (
    <SectionPage href="/categories/">
      {getExplorer().map(({ name, count, folders }) => (
        <CategoryCard key={name} name={name} count={count}>
          {folders.map((folder) => ({ name: folder.name, count: folder.count, href: categoryPath(folder.name) }))}
        </CategoryCard>
      ))}
    </SectionPage>
  );
}
