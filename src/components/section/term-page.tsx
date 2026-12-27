import { EditorPage } from "@/components/editor/editor-page";
import { FolderIcon, Icon } from "@/components/icons";
import { Name } from "@/components/post/name";
import { TagLink } from "@/components/post/tag-link";
import { PostTitles } from "@/components/post/translated";
import { T } from "@/components/ui/t";
import { navigation } from "@/config/navigation";
import { toTexts, toTitles, type Post, type Term } from "@/lib/posts";
import { formatDate, toKstIso } from "@/lib/posts/date";
import { categoryPath, tagPath } from "@/lib/posts/paths";
import { getParentCategory, getTagsUsedWith } from "@/lib/posts/related";
import { ChipList, DetailFacts, DetailHeader, DetailSection, type Fact } from "./detail";
import { PostTable } from "./post-table";

const SUMMARY_LIMIT = 3;

const toRow = (post: Post) => ({ ...toTitles(post), date: formatDate(post.date), dateTime: toKstIso(post.date) });

/** 카테고리 하나, 태그 하나의 글 목록 */
export function TermPage({ kind, term }: { kind: "category" | "tag"; term: Term }) {
  const { name, posts } = term;
  const section = navigation.find((item) => item.icon === kind)!;
  const isTag = kind === "tag";
  const parent = isTag ? undefined : getParentCategory(term);
  const tags = getTagsUsedWith(term);
  const latest = formatDate(posts[0].date);
  return (
    <EditorPage
      title={<Name of={name} />}
      icon={<Icon name={isTag ? "tag" : "folder"} size={14} />}
      crumbs={[{ label: <T k={section.label} />, href: section.href }, { label: <Name of={name} /> }]}
      stackAside
      aside={
        <>
          <DetailFacts
            facts={[
              [<T key="posts" k="글" />, <T key="count" k="{{count}}개" values={{ count: posts.length }} />],
              [<T key="first" k="첫 글" />, formatDate(posts[posts.length - 1].date)],
              [<T key="latest" k="최근 글" />, latest],
              ...(parent ? [[<T key="parent" k="상위 카테고리" />, <Name key="name" of={parent} />] as Fact] : []),
            ]}
          />
          {tags.length > 0 && (
            <DetailSection title={<T k="함께 쓰인 태그" />}>
              <ChipList>
                {tags.map((tag) => (
                  <TagLink key={tag} name={tag} />
                ))}
              </ChipList>
            </DetailSection>
          )}
        </>
      }
    >
      <DetailHeader
        icon={
          <span className="max-lg:scale-[.56]">
            {isTag ? <Icon name="tag" size={64} strokeWidth={1.4} className="text-link" /> : <FolderIcon size={64} />}
          </span>
        }
        name={<Name of={name} />}
        meta={[
          parent ? <Name key="parent" of={parent} /> : <T key="kind" k={section.label} />,
          <T key="posts" k="글 {{count}}" values={{ count: posts.length }} />,
          <T key="latest" k="최근 글 {{date}}" values={{ date: latest }} />,
        ]}
        description={summarize(term)}
      />
      <div className="mb-[18px] flex border-b lg:mb-[22px]">
        <h2 className="-mb-px flex h-[46px] items-center border-b-2 border-accent text-[15px] text-text-strong lg:h-[38px] lg:text-sm">
          <T k="글 목록" />
        </h2>
      </div>
      <PostTable name={(isTag ? tagPath : categoryPath)(name)} posts={posts.map(toRow)} />
    </EditorPage>
  );
}

/** 따로 적어 둔 설명이 없으므로 먼저 쓴 글의 제목으로 대신한다 */
const summarize = ({ posts }: Term) => (
  <PostTitles posts={posts.slice(-SUMMARY_LIMIT).reverse().map(toTexts)} rest={posts.length - SUMMARY_LIMIT} />
);
