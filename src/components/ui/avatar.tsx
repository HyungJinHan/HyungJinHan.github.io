import { site } from "@/config/site";
import { cn } from "@/lib/utils";

/** 그림의 모서리 쪽 선이 원에 잘리지 않게 조금 줄여서 넣는다 */
export const Avatar = ({ src = site.avatar, className }: { src?: string; className: string }) => (
  <span className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white", className)}>
    <img src={src} alt="" width={72} height={72} className="size-[78%] object-cover" />
  </span>
);
