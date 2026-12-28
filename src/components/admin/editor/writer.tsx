"use client";

import { Tabs } from "radix-ui";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { TabTrigger } from "@/components/ui/tab-trigger";
import { useIsDesktop } from "@/hooks/use-media";
import { lineAt, useFind } from "@/hooks/use-find";
import { useInserts } from "@/hooks/use-inserts";
import { useSaveShortcuts } from "@/hooks/use-save-shortcuts";
import { useTextHistory } from "@/hooks/use-text-history";
import { lacksAlt } from "@/lib/admin/blanks";
import type { PostDocument } from "@/lib/admin/document";
import { applyEdit, insertSnippet, placeAfter, type Snippet } from "@/lib/admin/insert";
import { moveIn, moveOut, readMoves } from "@/lib/admin/list-level";
import { findImages } from "@/lib/admin/photos/image-text";
import { editAt } from "@/lib/admin/reveal";
import { findAll } from "@/lib/search/find";
import type { ManagedPost } from "@/lib/admin/posts";
import type { EditPart } from "@/lib/admin/route";
import { ABOUT_ID } from "@/lib/admin/drafts";
import { ABOUT_SYNTAX, SYNTAX, type Syntax } from "@/lib/admin/syntax";
import { writeSkills } from "@/lib/skills";
import { cn } from "@/lib/utils";
import { EditorTools } from "./editor-tools";
import { FindBar } from "./find-bar";
import { GuidePane } from "./guide-pane";
import { LinkDialog } from "./link-dialog";
import { PhotoDialog } from "./photo/photo-dialog";
import type { Written } from "./photo/types";
import { PreviewPane } from "./preview-pane";
import { SavedNotice } from "./saved-notice";
import { ShortcutPane } from "./shortcut-pane";
import { SkillDialog } from "./skill-dialog";
import { TextEditor } from "./text-editor";

const PANE = "min-h-0 outline-none [grid-area:pane] data-[state=inactive]:hidden";

const goIn = applyEdit(moveIn);
const goOut = applyEdit(moveOut);

type WriterProps = {
  /** 링크로 이을 글을 고를 때 쓴다 */
  posts: ManagedPost[];
  id: string;
  document: Written;
  startTab: "write" | "info";
  /** 열면서 바로 갈 곳 */
  openPart?: EditPart;
  /** 열면서 본문에서 찾을 말 */
  find?: string;
  isChanged: boolean;
  hasFailed: boolean;
  onBody: (body: string) => void;
  onCover?: (image: NonNullable<PostDocument["image"]>) => void;
  /** 저장하지 못한 것을 다시 저장한다 */
  onRetry: () => void;
  onExpire: () => void;
  token: string;
  /** 본문 말고 칸으로 나누어 적는 것 */
  infoLabel: string;
  info: (tools: { focusOn?: EditPart; pickCover: (files?: File[]) => void; /** 되돌릴 수 있게 본문을 고친다 */ writeBody: (body: string) => void }) => ReactNode;
  /** 미리보기에서 본문의 위와 아래 */
  head: ReactNode;
  foot?: ReactNode;
  /** 정보 화면의 글 기록 */
  calendar?: ReactNode;
};

/** 본문을 쓰는 곳. PC 는 왼쪽에 쓰고 오른쪽에서 확인한다. 휴대폰은 탭으로 한 번에 하나씩 본다 */
export function Writer({ posts, id, document, startTab, openPart, find: first, isChanged, hasFailed, onBody, onCover, onRetry, onExpire, token, infoLabel, info, head, foot, calendar }: WriterProps) {
  const { t } = useTranslation();
  const { body, isAbout } = document;
  const syntax = isAbout ? ABOUT_SYNTAX : SYNTAX;
  const field = useRef<HTMLTextAreaElement>(null);
  /** 미리보기가 따라갈 본문의 줄 */
  const caret = useRef<number | null>(first ? lineAt(body, findAll(body, first)[0]?.from ?? 0) : null);
  const [pointed, setPointed] = useState<{ line: number } | null>(null);
  const isDesktop = useIsDesktop();
  const [part, setPart] = useState(openPart);
  const [tab, setTab] = useState<string>(part === "photo" ? "preview" : part ? "info" : startTab);
  const shown = isDesktop ? (tab === "write" ? "preview" : tab) : tab === "shortcuts" ? "write" : tab;
  const history = useTextHistory(field, body, onBody);
  const inserts = useInserts({ field, body, isAbout });
  const { request, skills, link, pickPhoto } = inserts;
  const pickers = { skills: inserts.pickSkills, link: () => inserts.pickLink(), post: () => inserts.pickLink(true) };
  const linkable = useMemo(() => posts.filter(({ status, file }) => status === "published" && file !== id), [posts, id]);
  const isBlocked = request !== null || skills !== null || link !== null;
  const findInput = useRef<HTMLInputElement>(null);
  const find = useFind({
    input: findInput,
    field,
    body,
    first,
    isBlocked,
    onOpen: () => !isDesktop && setTab("write"),
    onReplace: history.replace,
    onMove: (line) => {
      caret.current = line;
      setPointed({ line });
    },
  });
  const saves = useSaveShortcuts({ id, isBlocked, isChanged, hasFailed, onRetry });

  const insert = (snippet: Snippet) => {
    if (field.current) insertSnippet(field.current, snippet);
  };
  const [moves, setMoves] = useState<ReturnType<typeof readMoves>>(null);
  // onSelect 는 버튼으로 고친 뒤 옮겨진 커서를 알려 주지 않는다
  useEffect(() => {
    if (isDesktop) return;
    const check = () => {
      if (!field.current || window.document.activeElement !== field.current) return;
      const { value, selectionStart: from, selectionEnd: to } = field.current;
      const next = readMoves(value, { from, to });
      setMoves((old) => (old?.in === next?.in && old?.out === next?.out ? old : next));
    };
    window.document.addEventListener("selectionchange", check);
    return () => window.document.removeEventListener("selectionchange", check);
  }, [isDesktop]);
  /** 문법 탭에서 고른 예시. 본문에 골라 둔 글자를 덮지 않는다. 휴대폰은 쓰기 탭으로 옮긴 다음 넣는다 */
  const insertExample = (item: Syntax) => {
    if (!isDesktop) flushSync(() => setTab("write"));
    if (item.dialog) pickers[item.dialog]();
    else if (field.current) insertSnippet(field.current, item, placeAfter(field.current.value, field.current.selectionEnd, item));
  };

  return (
    <>
      <Tabs.Root
        value={shown}
        onValueChange={(next) => {
          setTab(next);
          setPart(undefined);
        }}
        className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] [grid-template-areas:'tabs'_'pane'_'tools'] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[40px_minmax(0,1fr)] lg:[grid-template-areas:'tools_pane'_'text_pane']"
      >
        <Tabs.List aria-label={isAbout ? t("정보 쓰기") : t("글 쓰기")} className="flex border-b bg-shell [grid-area:tabs] lg:@container lg:absolute lg:top-0 lg:right-0 lg:left-1/2 lg:h-tabs lg:border-b-0 lg:shadow-[inset_0_-1px_var(--line)]">
          {!isDesktop && <PaneTab value="write" label={t("쓰기")} />}
          <PaneTab value="preview" label={t("미리보기")} />
          <PaneTab value="info" label={infoLabel} />
          <PaneTab value="guide" label={t("문법")} />
          {/* 키보드가 있는 PC 에만 보인다 */}
          {isDesktop && <PaneTab value="shortcuts" label={t("단축키")} />}
        </Tabs.List>
        <div hidden={!isDesktop && shown !== "write"} className="flex min-h-0 flex-col [grid-area:pane] [&[hidden]]:hidden lg:border-r lg:[grid-area:text]">
          {find.isOpen && <FindBar input={findInput} find={find} history={history} />}
          <TextEditor
            field={field}
            value={body}
            syntax={syntax}
            history={history}
            find={find.isOpen ? find : undefined}
            onCaret={(line, isPressed) => {
              caret.current = line;
              if (isPressed) setPointed({ line });
            }}
            onFiles={(files) => pickPhoto({ for: "body", files })}
            onDialog={(dialog) => pickers[dialog]()}
          />
        </div>
        <div data-tools hidden={!isDesktop && shown !== "write"} className="min-w-0 border-t bg-shell [grid-area:tools] lg:border-t-0 lg:border-r lg:border-b lg:bg-transparent">
          <EditorTools
            can={history.can}
            onUndo={history.undo}
            onRedo={history.redo}
            moves={isDesktop ? null : moves}
            onIndent={() => field.current && goIn(field.current)}
            onOutdent={() => field.current && goOut(field.current)}
            isFinding={find.isOpen}
            onFind={find.isOpen ? find.close : find.open}
            onInsert={insert}
            onCancel={() => field.current?.focus()}
            onPhoto={() => pickPhoto({ for: "body" })}
            onLink={pickers.link}
            onSkills={isAbout ? pickers.skills : undefined}
          />
        </div>
        <Tabs.Content value="preview" className={PANE}>
          <PreviewPane
            source={document}
            head={head}
            foot={foot}
            calendar={calendar}
            caret={caret}
            pointed={pointed}
            toOpen={part === "photo" ? findImages(body).findIndex(lacksAlt) : -1}
            onImage={(index, element) => {
              setPart(undefined);
              inserts.editImage(index, element);
            }}
            onLine={(line) => {
              if (!isDesktop) flushSync(() => setTab("write"));
              if (field.current) editAt(field.current, line);
            }}
          />
        </Tabs.Content>
        <Tabs.Content value="info" className={PANE}>
          {info({ focusOn: part, pickCover: inserts.pickCover, writeBody: (next) => history.write(next, false) })}
        </Tabs.Content>
        <Tabs.Content value="guide" className={PANE}>
          <GuidePane syntax={syntax} calendar={calendar} onInsert={insertExample} />
        </Tabs.Content>
        <Tabs.Content value="shortcuts" className={PANE}>
          <ShortcutPane />
        </Tabs.Content>
      </Tabs.Root>
      {saves > 0 && <SavedNotice key={saves} hasFailed={hasFailed} isChanged={isChanged} isSetting={id === ABOUT_ID} />}
      <PhotoDialog
        request={request}
        id={id}
        document={document}
        token={token}
        onInsert={(text) => inserts.put(text, request?.for === "edit" ? request.image : undefined)}
        onCover={(image) => {
          onCover?.(image);
          inserts.close();
        }}
        onClose={inserts.close}
        onClosed={inserts.handleClosed}
        onExpire={onExpire}
      />
      <LinkDialog posts={linkable} request={link} onSubmit={inserts.putLink} onClose={inserts.close} onClosed={inserts.handleClosed} />
      <SkillDialog request={skills} onSubmit={(ids) => inserts.put(writeSkills(ids, skills?.image?.raw), skills?.image)} onClose={inserts.close} onClosed={inserts.handleClosed} />
    </>
  );
}

/** 휴대폰은 고른 탭 아래에 줄을 긋고, PC 는 글 탭과 같은 모양이다 */
const PaneTab = ({ value, label }: { value: string; label: string }) => (
  <TabTrigger
    value={value}
    className={cn(
      "h-11 flex-1 justify-center whitespace-nowrap after:hidden max-[340px]:text-[13px]",
      "lg:h-tabs lg:flex-none lg:border-t-2 lg:border-r lg:border-b-0 lg:border-r-line lg:px-2 lg:text-[13px] lg:@min-[360px]:px-3.5",
      "lg:data-[state=active]:border-r-line lg:data-[state=active]:bg-editor",
    )}
  >
    {label}
  </TabTrigger>
);
