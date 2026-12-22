import { TermList } from "@/components/post/term-list";
import { getCategories } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/categories/", title: "Categories" });

export default function CategoriesPage() {
  return <TermList base="/categories" terms={getCategories()} />;
}
