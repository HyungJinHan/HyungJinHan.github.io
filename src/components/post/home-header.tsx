import { site } from "@/config/site";

export const HomeHeader = () => (
  <div className="flex items-center gap-4 pb-[18px] lg:gap-5 lg:pb-7">
    <img src={site.logo} alt="" width={72} height={72} className="size-14 rounded-full bg-white lg:size-[72px]" />
    <div>
      <h1 className="text-[26px] leading-tight font-medium text-heading lg:text-[32px]">{site.title}</h1>
      <p className="text-[15px] text-text-dim lg:text-base">{site.tagline}</p>
    </div>
  </div>
);
