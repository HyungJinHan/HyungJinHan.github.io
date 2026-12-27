import type { IconName } from "@/components/icons";
import { isTemplateSite } from "./template";

type NavigationItem = { icon: IconName; label: string; href: string };

export const navigation: NavigationItem[] = [
  { icon: "home", label: "홈", href: "/" },
  { icon: "category", label: "카테고리", href: "/categories/" },
  { icon: "tag", label: "태그", href: "/tags/" },
  { icon: "archive", label: "아카이브", href: "/archives/" },
  { icon: "info", label: "정보", href: "/about/" },
];

/** PC 의 왼쪽 메뉴에서 왼쪽 칸에 목록을 여는 것. 홈은 탭에, 정보는 프로필 메뉴에 있다 */
export const sideLists = navigation.filter((item): item is NavigationItem & { icon: "category" | "tag" | "archive" } => ["category", "tag", "archive"].includes(item.icon));

/** 홈은 2쪽부터 주소가 /page2/ 이고, 다른 언어의 첫 화면은 /en/ 이다 */
export const isCurrent = (href: string, pathname: string) =>
  href === "/" ? /^\/((page\d+|ko|en|ja)\/?)?$/.test(pathname) : pathname.startsWith(href);

/** 블로그가 아니라 템플릿 이야기라서 설정 메뉴에 둔다. 템플릿을 설명하는 사이트에만 있다 */
export const templateMenu: { icon: IconName; label: string; href: string }[] = isTemplateSite
  ? [
      { icon: "pen", label: "글 관리 체험", href: "/admin/" },
      { icon: "news", label: "릴리스 노트", href: "/releases/" },
      { icon: "talk", label: "문의하기", href: "/contact/" },
    ]
  : [];

/** 왼쪽 메뉴에는 없지만 탭으로 열리는 화면 */
export const templatePages = isTemplateSite ? [...templateMenu, { icon: "talk" as const, label: "문의 목록", href: "/contact/list/" }] : [];
