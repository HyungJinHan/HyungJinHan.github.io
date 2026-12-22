import { EditorPage } from "@/components/editor/editor-page";
import { Icon } from "@/components/icons";
import { ChipList, DetailFacts, DetailSection } from "@/components/section/detail";
import { EmojiTitle } from "@/components/section/emoji-title";
import { PostCalendar } from "@/components/section/post-calendar";
import { ProfileContact, ProfileHeader, ProfileTabs } from "@/components/section/profile";
import { ChipLink } from "@/components/post/tag-link";
import { getAbout } from "@/lib/about";
import { getPosts } from "@/lib/posts";
import { getCalendarYears, getCategoryLegend } from "@/lib/posts/categories";
import { formatDate } from "@/lib/posts/date";
import { getExplorer } from "@/lib/posts/explorer";
import { categoryPath } from "@/lib/posts/paths";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ path: "/about/", title: "About" });

const TOP_CATEGORIES = 4;

export default function AboutPage() {
  const { profile, cover, intro } = getAbout();
  const posts = getPosts();
  const categories = getExplorer().flatMap(({ folders }) => folders);
  const topCategories = categories.toSorted((a, b) => b.count - a.count).slice(0, TOP_CATEGORIES);
  return (
    <EditorPage
      title="정보"
      icon={<Icon name="info" size={14} />}
      crumbs={[{ label: "정보" }]}
      stackAside
      aside={
        <>
          <DetailFacts
            facts={[
              ["글", `${posts.length}개`],
              ["카테고리", `${categories.length}개`],
              ["첫 글", formatDate(posts[posts.length - 1].date)],
              ["최근 글", formatDate(posts[0].date)],
            ]}
          />
          <ProfileContact {...profile} />
          <DetailSection title="많이 쓴 카테고리">
            <ChipList>
              {topCategories.map(({ name }) => (
                <ChipLink key={name} href={categoryPath(name)}>
                  {name}
                </ChipLink>
              ))}
            </ChipList>
          </DetailSection>
        </>
      }
    >
      <ProfileHeader profile={profile} postCount={posts.length} />
      <ProfileTabs profile={profile} cover={cover && <div dangerouslySetInnerHTML={{ __html: cover }} />} intro={intro}>
        <section className="mt-[30px]">
          <div className="post-content about-content">
            <h2>
              <EmojiTitle text="글 기록 🌱" />
            </h2>
          </div>
          <PostCalendar years={getCalendarYears()} legend={getCategoryLegend()} />
        </section>
      </ProfileTabs>
    </EditorPage>
  );
}
