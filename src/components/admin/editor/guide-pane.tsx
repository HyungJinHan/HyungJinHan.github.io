"use client";

import { tRaw } from "@/lib/i18n";
import { Fragment, useState, type ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Key } from "@/components/ui/key";
import { Collapse } from "@/components/ui/collapse";
import { usePreview } from "@/hooks/use-preview";
import { searchSymbols, SYMBOLS } from "@/lib/admin/symbols";
import { searchSyntax, shortOf, type Syntax } from "@/lib/admin/syntax";
import { cn } from "@/lib/utils";
import { PreviewContent } from "./preview-content";

type GuidePaneProps = {
  syntax: Syntax[];
  /** 정보 화면의 글 기록. 정보 화면의 문법을 보일 때 준다 */
  calendar?: ReactNode;
  onInsert: (item: Syntax) => void;
};

export function GuidePane({ syntax, calendar, onInsert }: GuidePaneProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState(syntax[0].name);
  const items = searchSyntax(syntax, query);
  const isSearching = query.trim() !== "";
  const symbols = isSearching ? searchSymbols(query) : SYMBOLS;
  const table = symbols.length > 0 && <SymbolTable symbols={symbols} open={isSearching || opened === TABLE} onToggle={() => setOpened(opened === TABLE ? "" : TABLE)} onInsert={onInsert} />;
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pt-3.5 pb-2.5 lg:px-6">
        <input
          type="search"
          aria-label={t("문법 찾기")}
          placeholder={t("문법과 특수문자 찾기. 예: 각주, 화살표")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 w-full rounded border border-field-line bg-field px-3 text-base outline-none placeholder:text-text-dim focus:border-accent lg:h-8 lg:text-sm"
        />
        <p className="mt-2 text-[13px] text-text-dim">
          <Trans i18nKey="본문에서 <key>/</key> 를 눌러도 바로 넣을 수 있습니다." components={{ key: <Key /> }} />
        </p>
      </div>
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pb-8 lg:px-6">
        {items.length + symbols.length === 0 && <p className="py-8 text-center text-sm text-text-dim">{t("찾는 문법이 없습니다.")}</p>}
        {isSearching && table}
        {items.map((item, index) => (
          <div key={item.name}>
            {items[index - 1]?.group !== item.group && <h2 className="pt-4 pb-1.5 text-[13px] font-bold text-text-strong">{t(item.group)}</h2>}
            {!isSearching && item.group === "글자" && items[index - 1]?.group !== item.group && table}
            <GuideItem
              item={item}
              calendar={calendar}
              open={opened === item.name || (isSearching && items.length === 1)}
              onToggle={() => setOpened(opened === item.name ? "" : item.name)}
              onInsert={() => onInsert(item)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

const TABLE = "symbols";
const ROW = "flex h-[46px] w-full items-center gap-2 border-t px-1.5 text-left transition-colors hover:bg-hover lg:h-9 lg:text-sm";

type SymbolTableProps = { symbols: Syntax[]; open: boolean; onToggle: () => void; onInsert: (item: Syntax) => void };

/** 특수문자는 하나하나 설명할 것이 없어 표로 모아 두고, 누르면 바로 넣는다 */
function SymbolTable({ symbols, open, onToggle, onInsert }: SymbolTableProps) {
  const { t } = useTranslation();
  return (
    <>
      <button type="button" aria-expanded={open} onClick={onToggle} className={ROW}>
        <Icon name="chevron" size={12} className={cn("shrink-0 text-text-dim transition-transform", open && "rotate-90")} />
        <span className="shrink-0">{t("특수문자")}</span>
        <span className="min-w-0 flex-1 truncate text-right font-mono text-xs text-text-dim">① ㉠ → × ※</span>
      </button>
      <Collapse open={open}>
        <div className="px-1.5 pt-1.5 pb-4 lg:pl-[26px]">
          <p className="mb-2 text-[13px] text-text-dim">{t("누르면 커서 자리에 들어갑니다")}</p>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-0.5 lg:grid-cols-[repeat(auto-fill,minmax(32px,1fr))]">
            {symbols.map((item, index) => (
              <Fragment key={item.name}>
                {symbols[index - 1]?.group !== item.group && <h3 className="col-span-full pt-2 pb-0.5 text-[13px] text-text-dim">{t(item.group)}</h3>}
                <button
                  type="button"
                  aria-label={`${item.name} ${t(item.short!)}`}
                  title={t(item.short!)}
                  onClick={() => onInsert(item)}
                  className="flex h-11 items-center justify-center rounded text-xl text-text-strong transition-colors hover:bg-hover active:bg-selected lg:h-8 lg:text-[17px]"
                >
                  {item.name}
                </button>
              </Fragment>
            ))}
          </div>
        </div>
      </Collapse>
    </>
  );
}

type GuideItemProps = { item: Syntax; calendar?: ReactNode; open: boolean; onToggle: () => void; onInsert: () => void };

function GuideItem({ item, calendar, open, onToggle, onInsert }: GuideItemProps) {
  const { t } = useTranslation();
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={ROW}
      >
        <Icon name="chevron" size={12} className={cn("shrink-0 text-text-dim transition-transform", open && "rotate-90")} />
        <span className="shrink-0">{t(item.name, { context: "syntax" })}</span>
        <span className="min-w-0 flex-1 truncate text-right font-mono text-xs text-text-dim">{shortOf(item)}</span>
      </button>
      <Collapse open={open}>
        <div className="pt-1.5 pr-1.5 pb-4 pl-[26px]">
          {item.help && <p className="mb-2 text-[13px] text-text-dim">{t(item.help)}</p>}
          <div className="rounded-t-md border px-4 py-3.5 [&_.post-content]:mt-0! [&_.post-content>:last-child]:mb-0!">
            {open && <Example source={tRaw(item.example)} calendar={calendar} />}
          </div>
          <pre className="rounded-b-md border border-t-0 bg-shell px-4 py-2.5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap">{tRaw(item.example)}</pre>
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={onInsert}
              className="flex h-11 items-center gap-2 rounded border border-field-line px-3.5 text-[15px] transition-colors hover:bg-hover active:bg-selected lg:h-[30px] lg:text-[13px]"
            >
              <Icon name="plus" size={14} />
              {t("본문에 넣기")}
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
