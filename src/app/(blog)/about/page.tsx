import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { AboutContent } from "@/components/section/about-content";
import { ChipList, DetailFacts, DetailSection, type Fact } from "@/components/section/detail";
import { PostCalendar } from "@/components/section/post-calendar";
import { ProfileContact, ProfileHeader } from "@/components/section/profile";
import { Name } from "@/components/post/name";
import { ChipLink } from "@/components/post/tag-link";
import { T } from "@/components/ui/t";
import { withBase } from "@/config/base-path";
import { getAbout } from "@/lib/about";
import { t } from "@/lib/i18n";
import { hasMath } from "@/lib/markdown/math";
import { getPosts } from "@/lib/posts";
import { getCalendar } from "@/lib/posts/categories";
import { formatDate } from "@/lib/posts/date";
import { getExplorer } from "@/lib/posts/explorer";
import { categoryPath } from "@/lib/posts/paths";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/about/", title: t("정보") });

const TOP_CATEGORIES = 4;

export default function AboutPage() {
  const { profile, html } = getAbout();
  const posts = getPosts();
  const categories = getExplorer().flatMap(({ folders }) => folders);
  const topCategories = categories.toSorted((a, b) => b.count - a.count).slice(0, TOP_CATEGORIES);
  return (
    <EditorPage
      title={<T k="정보" />}
      icon={<Icon name="info" size={14} />}
      crumbs={[{ label: <T k="정보" /> }]}
      stackAside
      aside={
        <>
          <DetailFacts
            facts={[
              [<T key="posts" k="글" />, <T key="count" k="{{count}}개" values={{ count: posts.length }} />],
              [<T key="categories" k="카테고리" />, <T key="count" k="{{count}}개" values={{ count: categories.length }} />],
              ...(posts.length
                ? ([
                    [<T key="first" k="첫 글" />, formatDate(posts[posts.length - 1].date)],
                    [<T key="latest" k="최근 글" />, formatDate(posts[0].date)],
                  ] as Fact[])
                : []),
            ]}
          />
          <ProfileContact {...profile} />
          {topCategories.length > 0 && (
            <DetailSection title={<T k="많이 쓴 카테고리" />}>
              <ChipList>
                {topCategories.map(({ name }) => (
                  <ChipLink key={name} href={categoryPath(name)}>
                    <Name of={name} />
                  </ChipLink>
                ))}
              </ChipList>
            </DetailSection>
          )}
        </>
      }
    >
      <ProfileHeader profile={profile} postCount={posts.length} />
      {hasMath(html) && <link rel="stylesheet" href={withBase("/katex/katex.min.css")} precedence="default" />}
      <AboutContent html={html} calendar={<PostCalendar {...getCalendar()} />} />
    </EditorPage>
  );
}
