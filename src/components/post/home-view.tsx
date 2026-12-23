import Link from "next/link";
import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { GameButton } from "@/components/terminal/game-button";
import { RunButton } from "@/components/terminal/run-button";
import { site } from "@/config/site";
import { getHomePages, getPosts } from "@/lib/posts";
import { formatDate } from "@/lib/posts/date";
import { HomeCode, POSTS_START } from "./home-code";
import { Pager } from "./pager";
import { PopularTags } from "./popular-tags";
import { PostList } from "./post-list";

export function HomeView({ page }: { page: number }) {
  const pages = getHomePages();
  const posts = pages[page - 1];
  return (
    <EditorPage title="홈" icon={<Icon name="home" size={14} />} crumbs={[{ label: "홈" }]} aside={<PopularTags />}>
      {page === 1 ? (
        <>
          <HomeCode lens={<Lens />} />
          <PostList posts={posts} name="recentPosts" start={POSTS_START} />
        </>
      ) : (
        <>
          <h1 className="sr-only">
            {site.title} {page}쪽
          </h1>
          <PostList posts={posts} name="posts" start={1} />
        </>
      )}
      <Pager current={page} total={pages.length} />
    </EditorPage>
  );
}

/** 편집기가 코드 위에 붙이는 작은 링크 */
function Lens() {
  const posts = getPosts();
  const latest = posts.find(({ listed }) => listed);
  const links = [
    { label: `글 ${posts.length}개`, href: "/archives/" },
    ...(latest ? [{ label: `최근 글 ${formatDate(latest.date)}`, href: latest.url }] : []),
    { label: "소개", href: "/about/" },
  ];
  return (
    <>
      {links.map(({ label, href }, index) => (
        <span key={href} className="flex items-center">
          {index > 0 && <Divider />}
          <Link href={href} className="py-3 transition-colors hover:text-link lg:py-0.5">
            {label}
          </Link>
        </span>
      ))}
      <span className="hidden items-center lg:flex">
        <Divider />
        <RunButton />
      </span>
      <span className="flex items-center lg:hidden">
        <Divider />
        <GameButton />
      </span>
    </>
  );
}

const Divider = () => (
  <span aria-hidden="true" className="px-2 max-[374px]:px-1">
    |
  </span>
);
