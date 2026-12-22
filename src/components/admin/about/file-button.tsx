"use client";

import type { ReactNode } from "react";
import { ACCEPT } from "@/lib/admin/photos/prepare";
import { cn } from "@/lib/utils";

type FileButtonProps = { label: string; disabled: boolean; className: string; onFile: (file: File) => void; children: ReactNode };

/** 누르면 파일을 고르는 단추. 파일 입력칸이 보이지 않게 위를 덮는다 */
export const FileButton = ({ label, disabled, className, onFile, children }: FileButtonProps) => (
  <label className={cn("relative has-focus-visible:outline-2 has-focus-visible:outline-accent has-disabled:opacity-45", className)}>
    {children}
    <input
      type="file"
      accept={ACCEPT}
      aria-label={label}
      disabled={disabled}
      onChange={({ target }) => {
        const file = target.files?.[0];
        // 같은 파일을 다시 골라도 알 수 있게 비운다
        target.value = "";
        if (file) onFile(file);
      }}
      className="absolute inset-0 cursor-pointer opacity-0 file:cursor-pointer disabled:cursor-default"
    />
  </label>
);
