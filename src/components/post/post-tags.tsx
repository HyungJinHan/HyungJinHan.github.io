import { Icon } from "@/components/icons";
import { PARTS } from "@/lib/posts/example";
import { cn } from "@/lib/utils";
import { Name } from "./name";
import { CHIP, TagLink } from "./tag-link";

const TAG = "px-2.5 text-[13px] max-lg:py-[7px] max-lg:text-sm";

type PostTagsProps = { tags: string[]; /** 설명 글에 넣는 예시. 없는 글이라 누를 수 없다 */ isExample?: boolean };

/** 글 끝의 태그 */
export function PostTags({ tags, isExample }: PostTagsProps) {
  return (
    <div data-part={isExample ? PARTS.tags : undefined} className="flex flex-wrap items-center gap-2">
      <Icon name="tag" size={17} />
      {tags.map((name) =>
        isExample ? (
          <span key={name} className={cn(CHIP, TAG)}>
            <Name of={name} />
          </span>
        ) : (
          <TagLink key={name} name={name} className={TAG} />
        ),
      )}
    </div>
  );
}
