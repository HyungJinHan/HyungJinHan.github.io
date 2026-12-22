import { cn } from "@/lib/utils";

/** 스켈레톤 한 조각. width 는 % */
export const Bone = ({ className, width }: { className?: string; width?: number }) => (
  <div className={cn("skeleton", className)} style={width ? { width: `${width}%` } : undefined} />
);
