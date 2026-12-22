import type { ReactNode } from "react";

export const SectionTitle = ({ children }: { children: ReactNode }) => (
  <h1 className="mb-[18px] text-2xl leading-[1.3] font-medium text-heading lg:mb-6 lg:text-[28px]">{children}</h1>
);
