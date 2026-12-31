import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";

/** 바깥 사이트를 새 창으로 여는 글자 */
export const ExternalLink = ({ href, className, children }: { href: string; className?: string; children?: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener" className={cn("text-link hover:underline", className)}>
    {children}
    <Icon name="external" size={13} className="ml-1 inline align-[-1px]" />
  </a>
);
