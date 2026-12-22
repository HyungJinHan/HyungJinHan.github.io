import { EditorPage } from "@/components/editor/editor-page";
import { GitHubIcon, Icon } from "@/components/icons";
import { AboutTabs } from "@/components/section/about-tabs";
import { ChipList, DetailFacts, DetailHeader, DetailSection } from "@/components/section/detail";
import { PostCalendar } from "@/components/section/post-calendar";
import { ChipLink } from "@/components/post/tag-link";
import { site } from "@/config/site";
import { getAbout } from "@/lib/about";
import { getPosts } from "@/lib/posts";
import { getCalendarYears, getCategoryLegend } from "@/lib/posts/categories";
import { formatDate } from "@/lib/posts/date";
import { getExplorer } from "@/lib/posts/explorer";
import { categoryPath } from "@/lib/posts/paths";
import { pageMetadata } from "@/lib/seo/metadata";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({ path: "/about/", title: "About" });

const TOP_CATEGORIES = 4;

const LINKS = [
  { name: "GitHub", icon: <GitHubIcon size={15} />, href: site.links.github, primary: true },
  { name: "LinkedIn", icon: <Icon name="linkedin" size={15} />, href: site.links.linkedin },
  { name: "홈페이지", icon: <Icon name="home" size={15} />, href: site.links.homepage },
];

export default function AboutPage() {
  const { intro, cover, tech, contact } = getAbout();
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
          {contact && (
            <DetailSection title="연락처 💌">
              <div className="about-contact" dangerouslySetInnerHTML={{ __html: contact }} />
            </DetailSection>
          )}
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
      <DetailHeader
        icon={<img src={site.avatar} alt="" width={128} height={128} className="size-full bg-white object-cover" />}
        name={site.author}
        meta={[site.title, site.job, `글 ${posts.length}`]}
        description={site.tagline}
        actions={LINKS.map(({ name, icon, href, primary }) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "flex h-10 items-center gap-[7px] rounded-[3px] px-[13px] text-sm transition-[filter] hover:brightness-110 active:brightness-95 lg:h-7 lg:px-[11px] lg:text-[13px]",
              primary ? "bg-remote text-white" : "bg-selected text-text-strong",
            )}
          >
            {icon}
            {name}
          </a>
        ))}
      />
      <AboutTabs
        tabs={[
          {
            name: "소개",
            content: (
              <>
                <Prose html={cover} />
                <div className="mt-[30px]">
                  <Prose html={intro} />
                </div>
                <section className="mt-[30px]">
                  <div className="post-content about-content">
                    <h2>글 기록 🌱</h2>
                  </div>
                  <PostCalendar years={getCalendarYears()} legend={getCategoryLegend()} />
                </section>
              </>
            ),
          },
          { name: "기술", content: <Prose html={tech} /> },
        ]}
      />
    </EditorPage>
  );
}

const Prose = ({ html }: { html: string }) => (
  <div className="post-content about-content" dangerouslySetInnerHTML={{ __html: html }} />
);
