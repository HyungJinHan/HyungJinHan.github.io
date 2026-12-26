import Link from "next/link";
import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { GameButton } from "@/components/terminal/game-button";
import { RunButton } from "@/components/terminal/run-button";
import { T } from "@/components/ui/t";
import { site } from "@/config/site";
import { isTemplateSite } from "@/config/template";
import { defaultLanguage } from "@/lib/i18n";
import type { Language } from "@/lib/languages";
import { getHomePages, getPosts, toTexts, type Post } from "@/lib/posts";
import { formatDate } from "@/lib/posts/date";
import { homeUrls, type HomeIntro } from "@/lib/template/home";
import { cn } from "@/lib/utils";
import { CodeLine, HomeCode, POSTS_START, RegionEnd } from "./home-code";
import { LanguageLinks } from "./language-links";
import { LanguageSwitch } from "./language-switch";
import { Pager } from "./pager";
import { PopularTags } from "./popular-tags";
import { PostList } from "./post-list";
import { PostLink } from "./translated";

type HomeViewProps = { page: number; language?: Language; intro?: HomeIntro };

/** language 의 번역으로 바꿔 둔다. 검색 엔진이 받는 화면에 처음부터 그 언어의 제목이 들어간다 */
const translate = (post: Post, language: Language) => post.translations?.[language] ?? post;

export function HomeView({ page, language = defaultLanguage, intro }: HomeViewProps) {
  const pages = getHomePages();
  const posts = (pages[page - 1] ?? []).map((post) => (language === defaultLanguage ? post : translate(post, language)));
  const urls = page === 1 ? homeUrls : undefined;
  const pinned = posts.filter((post) => post.pinned);
  const others = posts.filter((post) => !post.pinned);
  const start = page === 1 ? POSTS_START : 1;
  // 배열의 첫 줄과 끝 줄, 그 아래 빈 줄까지 셋을 더한다
  const next = start + (pinned.length > 0 ? pinned.length * 2 + 3 : 0);
  const lists = (
    <>
      {pinned.length > 0 && <PostList posts={pinned} name="pinnedPosts" type="Pinned" start={start} />}
      {pinned.length > 0 && others.length > 0 && <CodeLine number={next - 1} />}
      {(others.length > 0 || pinned.length === 0) && <PostList posts={others} name={page === 1 ? "recentPosts" : "posts"} type={page === 1 ? "Recent" : "Post"} start={next} />}
    </>
  );
  return (
    <EditorPage isHome title={<T k="홈" />} icon={<Icon name="home" size={14} />} crumbs={[{ label: <T k="홈" /> }]} beside={urls && <LanguageLinks current={language} urls={urls} />} aside={<PopularTags />}>
      {urls && <LanguageSwitch current={language} urls={urls} />}
      {page === 1 ? (
        <>
          <HomeCode lens={<Lens />} intro={intro} />
          {lists}
          <RegionEnd number={others.length > 0 || pinned.length === 0 ? next + others.length * 2 + 2 : next - 1} />
        </>
      ) : (
        <>
          <h1 className="sr-only">
            {site.title} <T k="{{page}}쪽" values={{ page }} />
          </h1>
          {lists}
        </>
      )}
      <Pager current={page} total={pages.length} />
    </EditorPage>
  );
}

const LENS = "py-3 transition-colors hover:text-link lg:py-0.5";

/** 편집기가 코드 위에 붙이는 작은 링크 */
function Lens() {
  const posts = getPosts();
  const latest = posts.find(({ listed }) => listed);
  // 소개는 메뉴에도 있어, 아주 좁은 화면에서 한 줄에 다 놓이지 않으면 뺀다
  const links = [
    { label: <T k="글 {{count}}개" values={{ count: posts.length }} />, href: "/archives/" },
    ...(latest ? [{ label: <T k="최근 글 {{date}}" values={{ date: formatDate(latest.date) }} />, post: toTexts(latest) }] : []),
    { label: <T k="소개" />, href: "/about/", isExtra: true },
  ];
  return (
    <>
      {links.map(({ label, isExtra, ...to }, index) => (
        <span key={index} className={cn("flex items-center", isExtra && "max-[359px]:hidden")}>
          {index > 0 && <Divider />}
          {to.post ? (
            <PostLink post={to.post} className={LENS}>
              {label}
            </PostLink>
          ) : (
            <Link href={to.href} className={LENS}>
              {label}
            </Link>
          )}
        </span>
      ))}
      <span className="hidden items-center lg:flex">
        {isTemplateSite && (
          <>
            <Divider />
            <Link href="/admin/" className={LENS}>
              <T k="글 관리 체험" />
            </Link>
          </>
        )}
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
