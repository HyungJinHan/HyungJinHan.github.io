"use client";

import { useState, type DragEvent, type ReactNode } from "react";

const hasFiles = ({ dataTransfer }: DragEvent) => dataTransfer.types.includes("Files");

type FileDropProps = { onFiles: (files: File[]) => void; className?: string; children: (count: number) => ReactNode };

/** 파일을 끌어다 놓는 자리. 위에 올라와 있는 파일 수를 알려 준다 */
export function FileDrop({ onFiles, className, children }: FileDropProps) {
  const [count, setCount] = useState(0);
  return (
    <div
      className={className}
      onDragOver={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = "copy";
        // 사파리는 놓기 전까지 몇 개인지 알려 주지 않는다
        setCount(event.dataTransfer.items.length || 1);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setCount(0);
      }}
      onDrop={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        event.stopPropagation();
        setCount(0);
        onFiles([...event.dataTransfer.files]);
      }}
    >
      {children(count)}
    </div>
  );
}

/** 자리를 벗어나 놓으면 브라우저가 쓰던 화면을 떠나 그 파일을 연다 */
export function blockFileDrop(event: DragEvent) {
  if (!hasFiles(event)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "none";
}
