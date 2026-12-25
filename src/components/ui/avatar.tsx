import { Icon } from "@/components/icons";
import { withBase } from "@/config/base-path";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

/** 원에 꽉 채운다. 프로필 사진을 뺐으면 사람 아이콘이 나온다 */
export const Avatar = ({ src = site.avatar, className }: { src?: string; className: string }) => (
  <span className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-full", src ? "bg-white" : "bg-selected text-text-strong", className)}>
    {src ? <img src={withBase(src)} alt="" width={72} height={72} className="size-full object-cover" /> : <Icon name="person" className="size-[62%]" />}
  </span>
);
