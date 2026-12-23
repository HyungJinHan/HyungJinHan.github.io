"use client";

import { Tabs } from "radix-ui";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Icon, MarkdownIcon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { TabTrigger } from "@/components/ui/tab-trigger";
import { useSaveFailed } from "@/hooks/use-drafts";
import { useIsDesktop } from "@/hooks/use-media";
import { usePhotos } from "@/hooks/use-photos";
import { usePostDocument } from "@/hooks/use-post-document";
import { useSaveShortcuts } from "@/hooks/use-save-shortcuts";
import { useTextHistory } from "@/hooks/use-text-history";
import { useVisibleArea } from "@/hooks/use-visible-area";
import { lacksAlt } from "@/lib/admin/blanks";
import { titleOf } from "@/lib/admin/document";
import type { Draft } from "@/lib/admin/drafts";
import { insertBlock, insertSnippet, placeAfter, type Snippet } from "@/lib/admin/insert";
import { findImages } from "@/lib/admin/photos/image-text";
import { fileName } from "@/lib/admin/photos/library";
import type { ManagedPost } from "@/lib/admin/posts";
import { changesPath, LIST_PATH, type EditPart } from "@/lib/admin/route";
import type { Target } from "@/lib/admin/rows";
import { cn } from "@/lib/utils";
import type { Account } from "../account-menu";
import { AdminShell } from "../admin-shell";
import { DemoBar } from "../demo-badge";
import { ChangedDot } from "../changed-dot";
import { EditorTools } from "./editor-tools";
import { blockFileDrop } from "./file-drop";
import { GuidePane } from "./guide-pane";
import { InfoPane } from "./info-pane";
import { LoadFailed } from "./load-failed";
import { PhotoDialog } from "./photo/photo-dialog";
import type { PhotoRequest } from "./photo/types";
import { PostSidebar } from "./post-sidebar";
import { PreviewPane } from "./preview-pane";
import { SavedNotice, savedText } from "./saved-notice";
import { ShortcutPane } from "./shortcut-pane";
import { TextEditor } from "./text-editor";

const PANES = [
  { value: "preview", label: "미리보기" },
  { value: "info", label: "글 정보" },
  { value: "guide", label: "문법" },
];
/** 키보드가 있는 PC 에만 보인다 */
const SHORTCUT_PANE = { value: "shortcuts", label: "단축키" };
const PANE = "min-h-0 outline-none [grid-area:pane] data-[state=inactive]:hidden";

type EditScreenProps = {
  target: Target;
  /** 열면서 바로 갈 곳 */
  openPart?: EditPart;
  posts: ManagedPost[];
  drafts: Draft[];
  token: string;
  account: Account;
  changeCount: number;
  onNew: () => void;
  onExpire: () => void;
};

/** PC 는 왼쪽에 쓰고 오른쪽에서 확인한다. 휴대폰은 탭으로 한 번에 하나씩 본다 */
export function EditScreen({ target, openPart, posts, drafts, token, account, changeCount, onNew, onExpire }: EditScreenProps) {
  const { document, update, changed, failure, retry } = usePostDocument({ target, token, onExpire });
  const field = useRef<HTMLTextAreaElement>(null);
  /** 미리보기가 따라갈 본문의 줄 */
  const caret = useRef<number | null>(null);
  const [pointed, setPointed] = useState<{ line: number } | null>(null);
  const isDesktop = useIsDesktop();
  const [part, setPart] = useState(openPart);
  const [tab, setTab] = useState(part === "photo" ? "preview" : part || !(target.post || target.draft) ? "info" : "write");
  const shown = isDesktop ? (tab === "write" ? "preview" : tab) : tab === SHORTCUT_PANE.value ? "write" : tab;
  const area = useVisibleArea(!isDesktop);
  const saveFailed = useSaveFailed();
  const photos = usePhotos();
  const [request, setRequest] = useState<PhotoRequest | null>(null);
  /** 사진 창이 닫히며 초점을 옮긴 다음에 넣어야 커서가 넣은 자리에 있다 */
  const afterClose = useRef<(() => void) | null>(null);

  const history = useTextHistory(field, document?.body ?? "", (body) => update({ body }));
  const saves = useSaveShortcuts({
    id: target.id,
    isReady: document !== undefined,
    isBlocked: request !== null,
    isChanged: changed,
    hasFailed: saveFailed,
    onRetry: () => update({}),
  });

  const insert = (snippet: Snippet) => {
    if (field.current) insertSnippet(field.current, snippet);
  };
  /** 문법 탭에서 고른 예시. 본문에 골라 둔 글자를 덮지 않는다. 휴대폰은 쓰기 탭으로 옮긴 다음 넣는다 */
  const insertExample = (snippet: Snippet) => {
    if (!isDesktop) flushSync(() => setTab("write"));
    if (field.current) insertSnippet(field.current, snippet, placeAfter(field.current.value, field.current.selectionEnd, snippet));
  };

  const pickPhoto = (next: PhotoRequest) => {
    afterClose.current = () => field.current?.focus();
    setRequest(next);
  };
  const finishPhoto = (run?: () => void) => {
    if (run) afterClose.current = run;
    setRequest(null);
  };
  const insertPhoto = (text: string) =>
    finishPhoto(() => {
      if (!field.current) return;
      if (request?.for === "edit") insertSnippet(field.current, { before: text, text: "", after: "" }, request.image);
      else insertBlock(field.current, text);
    });
  const editPhoto = (index: number, element: HTMLImageElement) => {
    setPart(undefined);
    const image = document && findImages(document.body)[index];
    if (!image) return;
    const photo = [...photos.values()].find(({ url }) => url === element.src);
    const name = photo ? fileName(photo.path) : fileName(decodeURIComponent(new URL(element.src).pathname));
    setRequest({ for: "edit", image, name, src: element.src, detail: photo?.detail ?? `${element.naturalWidth}×${element.naturalHeight}` });
    afterClose.current = null;
  };

  const title = document ? titleOf(document) : (target.post?.title ?? "");
  const saved = savedText(saveFailed, changed);
  const count = `${document?.body.replace(/\s/g, "").length ?? 0}자`;
  const isPrivate = document ? !document.published : target.post?.status === "private";

  return (
    <AdminShell
      account={account}
      screen="edit"
      changeCount={changeCount}
      isLoading={!document && !failure}
      status={
        document && (
          <>
            <span role="status" className={saveFailed ? "text-hash" : undefined}>
              {saved}
            </span>
            <span className="ml-auto tabular-nums">{count}</span>
            <span>UTF-8</span>
            <span>Markdown</span>
          </>
        )
      }
    >
      <main
        style={area}
        onDragOver={blockFileDrop}
        onDrop={blockFileDrop}
        className="fixed inset-x-0 z-10 flex h-dvh bg-editor px-safe lg:top-title lg:bottom-status lg:left-12 lg:h-auto"
      >
        <PostSidebar target={target} posts={posts} drafts={drafts} onNew={onNew} />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="border-b bg-shell pt-[env(safe-area-inset-top)] lg:hidden">
            <div className="flex h-12 items-center">
              <a href={LIST_PATH} aria-label="글 목록으로" className="flex size-12 items-center justify-center text-text-dim">
                <Icon name="back" size={20} />
              </a>
              <span className="flex-1 truncate text-center font-medium text-text-strong">{title}</span>
              {changed ? (
                <a href={changesPath(target.id)} className="flex h-12 items-center px-3.5 text-[15px] text-link">
                  발행
                </a>
              ) : (
                <span className="w-12" />
              )}
            </div>
            <DemoBar />
          </div>
          <div className="hidden h-tabs shrink-0 bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex">
            <h1 className="flex max-w-80 items-center gap-2 border-t-2 border-r border-t-accent bg-editor px-3.5 text-[13px] text-text-strong">
              <MarkdownIcon size={11} />
              <span className="truncate">{title}</span>
              {isPrivate && (
                <span role="img" aria-label="비공개" title="비공개" className="text-text-dim">
                  <Icon name="lock" size={13} />
                </span>
              )}
              {changed && <ChangedDot />}
            </h1>
            {changed && (
              <a href={changesPath(target.id)} className={cn(buttonStyle(), "my-1 mr-2.5 ml-auto lg:h-7 lg:px-3.5 lg:text-[13px]")}>
                <Icon name="upload" size={14} />
                발행 준비
              </a>
            )}
          </div>
          {!document && !failure && <div aria-hidden="true" className="progress" />}
          {!document && failure && <LoadFailed message={failure} onRetry={retry} />}
          {document && (
            <Tabs.Root
              value={shown}
              onValueChange={(next) => {
                setTab(next);
                setPart(undefined);
              }}
              className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] [grid-template-areas:'tabs'_'pane'_'tools'] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[40px_minmax(0,1fr)] lg:[grid-template-areas:'tools_tabs'_'text_pane']"
            >
              <Tabs.List aria-label="글 쓰기" className="flex border-b bg-shell [grid-area:tabs] lg:gap-6 lg:bg-transparent lg:px-[26px]">
                {!isDesktop && <PaneTab value="write" label="쓰기" />}
                {PANES.map((pane) => (
                  <PaneTab key={pane.value} {...pane} />
                ))}
                {isDesktop && <PaneTab {...SHORTCUT_PANE} />}
              </Tabs.List>
              <div hidden={!isDesktop && shown !== "write"} className="min-h-0 [grid-area:pane] lg:border-r lg:[grid-area:text]">
                <TextEditor
                  field={field}
                  value={document.body}
                  history={history}
                  onCaret={(line, isPressed) => {
                    caret.current = line;
                    if (isPressed) setPointed({ line });
                  }}
                  onFiles={(files) => pickPhoto({ for: "body", files })}
                />
              </div>
              <div hidden={!isDesktop && shown !== "write"} className="min-w-0 border-t bg-shell [grid-area:tools] lg:border-t-0 lg:border-r lg:border-b lg:bg-transparent">
                <EditorTools can={history.can} onUndo={history.undo} onRedo={history.redo} onInsert={insert} onCancel={() => field.current?.focus()} onPhoto={() => pickPhoto({ for: "body" })} />
              </div>
              <Tabs.Content value="preview" className={PANE}>
                <PreviewPane document={document} caret={caret} pointed={pointed} toOpen={part === "photo" ? findImages(document.body).findIndex(lacksAlt) : -1} onImage={editPhoto} />
              </Tabs.Content>
              <Tabs.Content value="info" className={PANE}>
                <InfoPane document={document} focusOn={part} isAddressFixed={target.post?.status === "published"} onChange={update} onCover={(files) => setRequest({ for: "cover", files })} />
              </Tabs.Content>
              <Tabs.Content value="guide" className={PANE}>
                <GuidePane onInsert={insertExample} />
              </Tabs.Content>
              <Tabs.Content value={SHORTCUT_PANE.value} className={PANE}>
                <ShortcutPane />
              </Tabs.Content>
            </Tabs.Root>
          )}
          {document && (
            <div className="flex justify-between border-t bg-shell px-4 pt-1.5 pb-[calc(8px+env(safe-area-inset-bottom))] text-xs text-text-dim lg:hidden">
              <span className={saveFailed ? "text-hash" : undefined}>{saved}</span>
              <span className="tabular-nums">{count}</span>
            </div>
          )}
        </div>
      </main>
      {saves > 0 && <SavedNotice key={saves} hasFailed={saveFailed} isChanged={changed} />}
      {document && (
        <PhotoDialog
          request={request}
          id={target.id}
          document={document}
          token={token}
          onInsert={insertPhoto}
          onCover={(image) => {
            update({ image });
            finishPhoto();
          }}
          onClose={() => finishPhoto()}
          onClosed={() => {
            afterClose.current?.();
            afterClose.current = null;
          }}
          onExpire={onExpire}
        />
      )}
    </AdminShell>
  );
}

const PaneTab = ({ value, label }: { value: string; label: string }) => (
  <TabTrigger value={value} className="h-11 flex-1 justify-center after:hidden lg:h-10 lg:flex-none lg:text-[13px]">
    {label}
  </TabTrigger>
);
