import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { site } from "@/config/site";
import { getHomePages } from "@/lib/posts";
import { Pager } from "./pager";
import { PopularTags } from "./popular-tags";
import { PostList } from "./post-list";

export function HomeView({ page }: { page: number }) {
  const pages = getHomePages();
  return (
    <EditorPage title="홈" icon={<Icon name="home" size={14} />} crumbs={[{ label: "홈" }]} aside={<PopularTags />}>
      <div className="flex items-center gap-4 pb-[18px] lg:gap-5 lg:pb-7">
        <img
          src={site.logo}
          alt=""
          width={72}
          height={72}
          className="size-14 rounded-full bg-white lg:size-[72px]"
        />
        <div>
          <h1 className="text-[26px] leading-tight font-medium text-heading lg:text-[32px]">{site.title}</h1>
          <p className="text-[15px] text-text-dim lg:text-base">{site.tagline}</p>
        </div>
      </div>
      <PostList posts={pages[page - 1]} />
      <Pager current={page} total={pages.length} />
    </EditorPage>
  );
}
