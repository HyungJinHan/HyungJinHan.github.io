import Link from "next/link";
import { Name } from "@/components/post/name";
import { SectionPage } from "@/components/section/section-page";
import { t } from "@/lib/i18n";
import { getTags } from "@/lib/posts";
import { tagPath } from "@/lib/posts/paths";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/tags/", title: t("태그") });

export default function TagsPage() {
  const tags = getTags().filter(({ posts }) => posts.some((post) => post.listed));
  return (
    <SectionPage href="/tags/">
      <ul className="flex flex-wrap gap-2.5 lg:gap-[9px]">
        {tags.map(({ name, slug, posts }) => (
          <li key={slug} className="max-w-full">
            <Link
              href={tagPath(name)}
              prefetch={false}
              className="flex min-h-9 items-center gap-[7px] rounded border border-field-line px-[11px] py-1 text-[15px] text-link transition-colors hover:bg-hover active:bg-selected lg:min-h-[30px] lg:py-[3px] lg:px-2.5 lg:text-sm"
            >
              <Name of={name} />
              <span className="text-xs text-text-dim">{posts.length}</span>
            </Link>
          </li>
        ))}
      </ul>
    </SectionPage>
  );
}
