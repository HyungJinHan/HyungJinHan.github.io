import { startNavigation } from "@/hooks/use-navigation";

/** 화면을 옮기기 시작하면 Next.js 가 부른다 */
export const onRouterTransitionStart = (url: string) => startNavigation(url);
