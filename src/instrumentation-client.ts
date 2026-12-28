import { leaveWindow } from "@/hooks/use-back-to-close";
import { startNavigation } from "@/hooks/use-navigation";

/** 화면을 옮기기 시작하면 Next.js 가 부른다 */
export const onRouterTransitionStart = (url: string, type: "push" | "replace" | "traverse") => {
  if (type === "push") leaveWindow(url);
  startNavigation(url);
};
