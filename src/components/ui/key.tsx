import type { ReactNode } from "react";

export const Key = ({ children }: { children?: ReactNode }) => (
  <kbd className="inline-block min-w-6 rounded border border-field-line bg-shell px-[7px] py-0.5 text-center font-mono text-xs text-text">{children}</kbd>
);
