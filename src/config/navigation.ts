import type { IconName } from "@/components/icons";

type NavigationItem = { icon: IconName; label: string; href: string };

export const navigation: NavigationItem[] = [
  { icon: "home", label: "홈", href: "/" },
  { icon: "category", label: "카테고리", href: "/categories/" },
  { icon: "tag", label: "태그", href: "/tags/" },
  { icon: "archive", label: "아카이브", href: "/archives/" },
  { icon: "info", label: "정보", href: "/about/" },
];

/** 홈은 2쪽부터 주소가 /page2/ 다 */
export const isCurrent = (href: string, pathname: string) =>
  href === "/" ? /^\/(page\d+\/?)?$/.test(pathname) : pathname.startsWith(href);
