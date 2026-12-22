import { getPopularTags } from "@/lib/posts/related";
import { TagLink } from "./tag-link";

export function PopularTags() {
  return (
    <section>
      <h2 className="mb-3.5 text-[13px] font-bold text-heading">인기 태그</h2>
      <div className="flex flex-wrap gap-x-1.5 gap-y-2">
        {getPopularTags().map(({ name }) => (
          <TagLink key={name} name={name} />
        ))}
      </div>
    </section>
  );
}
