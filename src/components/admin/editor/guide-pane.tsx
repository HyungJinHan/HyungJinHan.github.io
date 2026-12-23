"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { Key } from "@/components/ui/key";
import { Collapse } from "@/components/ui/collapse";
import { usePreview } from "@/hooks/use-preview";
import { searchSyntax, type Syntax } from "@/lib/admin/syntax";
import { cn } from "@/lib/utils";
import { PreviewContent } from "./preview-content";

type GuidePaneProps = {
  syntax: Syntax[];
  /** 정보 화면의 글 기록. 정보 화면의 문법을 보일 때 준다 */
  calendar?: ReactNode;
  onInsert: (item: Syntax) => void;
};

export function GuidePane({ syntax, calendar, onInsert }: GuidePaneProps) {
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState(syntax[0].name);
  const items = searchSyntax(syntax, query);
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pt-3.5 pb-2.5 lg:px-6">
        <input
          type="search"
          aria-label="문법 찾기"
          placeholder="문법 찾기. 예: 각주, 표, 밑줄"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 w-full rounded border border-field-line bg-field px-3 text-base outline-none placeholder:text-text-dim focus:border-accent lg:h-8 lg:text-sm"
        />
        <p className="mt-2 text-[13px] text-text-dim">
          본문에서 <Key>/</Key> 를 눌러도 바로 넣을 수 있습니다.
        </p>
      </div>
      <div className="thin-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pb-8 lg:px-6">
        {items.length === 0 && <p className="py-8 text-center text-sm text-text-dim">찾는 문법이 없습니다.</p>}
        {items.map((item, index) => (
          <div key={item.name}>
            {items[index - 1]?.group !== item.group && <h2 className="pt-4 pb-1.5 text-[13px] font-bold text-text-strong">{item.group}</h2>}
            <GuideItem
              item={item}
              calendar={calendar}
              open={opened === item.name || (query.trim() !== "" && items.length === 1)}
              onToggle={() => setOpened(opened === item.name ? "" : item.name)}
              onInsert={() => onInsert(item)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

type GuideItemProps = { item: Syntax; calendar?: ReactNode; open: boolean; onToggle: () => void; onInsert: () => void };

function GuideItem({ item, calendar, open, onToggle, onInsert }: GuideItemProps) {
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex h-[46px] w-full items-center gap-2 border-t px-1.5 text-left transition-colors hover:bg-hover lg:h-9 lg:text-sm"
      >
        <Icon name="chevron" size={12} className={cn("shrink-0 text-text-dim transition-transform", open && "rotate-90")} />
        <span className="shrink-0">{item.name}</span>
        <span className="min-w-0 flex-1 truncate text-right font-mono text-xs text-text-dim">{item.short}</span>
      </button>
      <Collapse open={open}>
        <div className="pt-1.5 pr-1.5 pb-4 pl-[26px]">
          {item.help && <p className="mb-2 text-[13px] text-text-dim">{item.help}</p>}
          <div className="rounded-t-md border px-4 py-3.5 [&_.post-content]:mt-0! [&_.post-content>:last-child]:mb-0!">
            {open && <Example source={item.example} calendar={calendar} />}
          </div>
          <pre className="rounded-b-md border border-t-0 bg-shell px-4 py-2.5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap">{item.example}</pre>
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={onInsert}
              className="flex h-11 items-center gap-2 rounded border border-field-line px-3.5 text-[15px] transition-colors hover:bg-hover active:bg-selected lg:h-[30px] lg:text-[13px]"
            >
              <Icon name="plus" size={14} />
              본문에 넣기
            </button>
          </div>
        </div>
      </Collapse>
    </>
  );
}

function Example({ source, calendar }: { source: string; calendar?: ReactNode }) {
  const isAbout = calendar !== undefined;
  const preview = usePreview({ body: source, imagePath: "", math: true, mermaid: true, isAbout });
  return preview && <PreviewContent html={preview.html} isAbout={isAbout} calendar={calendar} />;
}
