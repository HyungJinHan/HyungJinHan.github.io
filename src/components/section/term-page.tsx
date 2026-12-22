import { EditorPage } from "@/components/editor/editor-page";
import { FolderIcon, Icon } from "@/components/icons";
import { TagLink } from "@/components/post/tag-link";
import { navigation } from "@/config/navigation";
import type { Term } from "@/lib/posts";
import { formatDate } from "@/lib/posts/date";
import { getParentCategory, getTagsUsedWith } from "@/lib/posts/related";
import { ChipList, DetailFacts, DetailHeader, DetailSection } from "./detail";
import { PostTable } from "./post-table";

const SUMMARY_LIMIT = 3;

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
      title={name}
      icon={<Icon name={isTag ? "tag" : "folder"} size={14} />}
      crumbs={[{ label: section.label, href: section.href }, { label: name }]}
      stackAside
      aside={
        <>
          <DetailFacts
            facts={[
              ["글", `${posts.length}개`],
              ["첫 글", formatDate(posts[posts.length - 1].date)],
              ["최근 글", latest],
              ...(parent ? [["상위 카테고리", parent] as [string, string]] : []),
            ]}
          />
          {tags.length > 0 && (
            <DetailSection title="함께 쓰인 태그">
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
        name={name}
        meta={[parent ?? section.label, `글 ${posts.length}`, `최근 글 ${latest}`]}
        description={summarize(term)}
      />
      <div className="mb-[18px] flex border-b lg:mb-[22px]">
        <h2 className="-mb-px flex h-[46px] items-center border-b-2 border-accent text-[15px] text-text-strong lg:h-[38px] lg:text-sm">
          글 목록
        </h2>
      </div>
      <PostTable posts={posts} />
    </EditorPage>
  );
}

/** 따로 적어 둔 설명이 없으므로 먼저 쓴 글의 제목으로 대신한다 */
function summarize({ posts }: Term) {
  const titles = posts.slice(-SUMMARY_LIMIT).reverse().map(({ title }) => title).join(", ");
  const rest = posts.length - SUMMARY_LIMIT;
  return rest > 0 ? `${titles} 외 ${rest}개` : titles;
}
