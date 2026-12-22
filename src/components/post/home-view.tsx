import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { getHomePages } from "@/lib/posts";
import { HomeHeader } from "./home-header";
import { Pager } from "./pager";
import { PopularTags } from "./popular-tags";
import { PostList } from "./post-list";

export function HomeView({ page }: { page: number }) {
  const pages = getHomePages();
  return (
    <EditorPage title="홈" icon={<Icon name="home" size={14} />} crumbs={[{ label: "홈" }]} aside={<PopularTags />}>
      <HomeHeader />
      <PostList posts={pages[page - 1]} />
      <Pager current={page} total={pages.length} />
    </EditorPage>
  );
}
