"use client";

import { Tabs } from "radix-ui";
import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { TabTrigger } from "@/components/ui/tab-trigger";
import { useIsDesktop } from "@/hooks/use-media";
import { usePhotos } from "@/hooks/use-photos";
import { useSaveShortcuts } from "@/hooks/use-save-shortcuts";
import { useTextHistory } from "@/hooks/use-text-history";
import { lacksAlt } from "@/lib/admin/blanks";
import type { PostDocument } from "@/lib/admin/document";
import { insertBlock, insertSnippet, placeAfter, type Snippet } from "@/lib/admin/insert";
import { findImages, type FoundImage } from "@/lib/admin/photos/image-text";
import { fileName } from "@/lib/admin/photos/library";
import type { EditPart } from "@/lib/admin/route";
import { ABOUT_SYNTAX, SYNTAX, type Syntax } from "@/lib/admin/syntax";
import { readSkills, writeSkills } from "@/lib/skills";
import { EditorTools } from "./editor-tools";
import { GuidePane } from "./guide-pane";
import { PhotoDialog } from "./photo/photo-dialog";
import type { PhotoRequest, Written } from "./photo/types";
import { PreviewPane } from "./preview-pane";
import { SavedNotice } from "./saved-notice";
import { ShortcutPane } from "./shortcut-pane";
import { SkillDialog, type SkillRequest } from "./skill-dialog";
import { TextEditor } from "./text-editor";

const PANE = "min-h-0 outline-none [grid-area:pane] data-[state=inactive]:hidden";

type WriterProps = {
  id: string;
  document: Written;
  startTab: "write" | "info";
  /** 열면서 바로 갈 곳 */
  openPart?: EditPart;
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
export function Writer({ id, document, startTab, openPart, isChanged, hasFailed, onBody, onCover, onRetry, onExpire, token, infoLabel, info, head, foot, calendar }: WriterProps) {
  const { body, isAbout } = document;
  const syntax = isAbout ? ABOUT_SYNTAX : SYNTAX;
  const field = useRef<HTMLTextAreaElement>(null);
  /** 미리보기가 따라갈 본문의 줄 */
  const caret = useRef<number | null>(null);
  const [pointed, setPointed] = useState<{ line: number } | null>(null);
  const isDesktop = useIsDesktop();
  const [part, setPart] = useState(openPart);
  const [tab, setTab] = useState<string>(part === "photo" ? "preview" : part ? "info" : startTab);
  const shown = isDesktop ? (tab === "write" ? "preview" : tab) : tab === "shortcuts" ? "write" : tab;
  const photos = usePhotos();
  const [request, setRequest] = useState<PhotoRequest | null>(null);
  const [skills, setSkills] = useState<(SkillRequest & { image?: FoundImage }) | null>(null);
  /** 창이 닫히며 초점을 옮긴 다음에 넣어야 커서가 넣은 자리에 있다 */
  const afterClose = useRef<(() => void) | null>(null);
  const history = useTextHistory(field, body, onBody);
  const saves = useSaveShortcuts({ id, isBlocked: request !== null || skills !== null, isChanged, hasFailed, onRetry });

  const insert = (snippet: Snippet) => {
    if (field.current) insertSnippet(field.current, snippet);
  };
  const pickPhoto = (next: PhotoRequest) => {
    afterClose.current = () => field.current?.focus();
    setRequest(next);
  };
  const pickSkills = () => {
    afterClose.current = () => field.current?.focus();
    setSkills({ ids: [], isNew: true });
  };
  /** 문법 탭에서 고른 예시. 본문에 골라 둔 글자를 덮지 않는다. 휴대폰은 쓰기 탭으로 옮긴 다음 넣는다 */
  const insertExample = (item: Syntax) => {
    if (!isDesktop) flushSync(() => setTab("write"));
    if (item.dialog) pickSkills();
    else if (field.current) insertSnippet(field.current, item, placeAfter(field.current.value, field.current.selectionEnd, item));
  };

  const close = (run?: () => void) => {
    if (run) afterClose.current = run;
    setRequest(null);
    setSkills(null);
  };
  const handleClosed = () => {
    afterClose.current?.();
    afterClose.current = null;
  };
  /** 고치던 것이 있으면 그 자리에, 없으면 커서 자리에 넣는다 */
  const put = (text: string, image?: FoundImage) =>
    close(() => {
      if (!field.current) return;
      if (image) insertSnippet(field.current, { before: text, text: "", after: "" }, image);
      else insertBlock(field.current, text);
    });

  /** 미리보기에서 누른 그림을 고친다 */
  const editImage = (index: number, element: HTMLImageElement) => {
    setPart(undefined);
    const image = findImages(body)[index];
    if (!image) return;
    afterClose.current = null;
    const ids = isAbout && readSkills(image.raw.target);
    if (ids) return setSkills({ ids, isNew: false, image });
    const photo = [...photos.values()].find(({ url }) => url === element.src);
    const name = photo ? fileName(photo.path) : fileName(decodeURIComponent(new URL(element.src).pathname));
    setRequest({ for: "edit", image, name, src: element.src, detail: photo?.detail ?? `${element.naturalWidth}×${element.naturalHeight}` });
  };

  return (
    <>
      <Tabs.Root
        value={shown}
        onValueChange={(next) => {
          setTab(next);
          setPart(undefined);
        }}
        className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] [grid-template-areas:'tabs'_'pane'_'tools'] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[40px_minmax(0,1fr)] lg:[grid-template-areas:'tools_tabs'_'text_pane']"
      >
        <Tabs.List aria-label={isAbout ? "정보 쓰기" : "글 쓰기"} className="flex border-b bg-shell [grid-area:tabs] lg:gap-6 lg:bg-transparent lg:px-[26px]">
          {!isDesktop && <PaneTab value="write" label="쓰기" />}
          <PaneTab value="preview" label="미리보기" />
          <PaneTab value="info" label={infoLabel} />
          <PaneTab value="guide" label="문법" />
          {/* 키보드가 있는 PC 에만 보인다 */}
          {isDesktop && <PaneTab value="shortcuts" label="단축키" />}
        </Tabs.List>
        <div hidden={!isDesktop && shown !== "write"} className="min-h-0 [grid-area:pane] lg:border-r lg:[grid-area:text]">
          <TextEditor
            field={field}
            value={body}
            syntax={syntax}
            history={history}
            onCaret={(line, isPressed) => {
              caret.current = line;
              if (isPressed) setPointed({ line });
            }}
            onFiles={(files) => pickPhoto({ for: "body", files })}
            onSkills={pickSkills}
          />
        </div>
        <div hidden={!isDesktop && shown !== "write"} className="min-w-0 border-t bg-shell [grid-area:tools] lg:border-t-0 lg:border-r lg:border-b lg:bg-transparent">
          <EditorTools
            can={history.can}
            onUndo={history.undo}
            onRedo={history.redo}
            onInsert={insert}
            onCancel={() => field.current?.focus()}
            onPhoto={() => pickPhoto({ for: "body" })}
            onSkills={isAbout ? pickSkills : undefined}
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
            onImage={editImage}
          />
        </Tabs.Content>
        <Tabs.Content value="info" className={PANE}>
          {info({ focusOn: part, pickCover: (files) => setRequest({ for: "cover", files }), writeBody: (next) => history.write(next, false) })}
        </Tabs.Content>
        <Tabs.Content value="guide" className={PANE}>
          <GuidePane syntax={syntax} calendar={calendar} onInsert={insertExample} />
        </Tabs.Content>
        <Tabs.Content value="shortcuts" className={PANE}>
          <ShortcutPane />
        </Tabs.Content>
      </Tabs.Root>
      {saves > 0 && <SavedNotice key={saves} hasFailed={hasFailed} isChanged={isChanged} />}
      <PhotoDialog
        request={request}
        id={id}
        document={document}
        token={token}
        onInsert={(text) => put(text, request?.for === "edit" ? request.image : undefined)}
        onCover={(image) => {
          onCover?.(image);
          close();
        }}
        onClose={() => close()}
        onClosed={handleClosed}
        onExpire={onExpire}
      />
      <SkillDialog request={skills} onSubmit={(ids) => put(writeSkills(ids, skills?.image?.raw), skills?.image)} onClose={() => close()} onClosed={handleClosed} />
    </>
  );
}

const PaneTab = ({ value, label }: { value: string; label: string }) => (
  <TabTrigger value={value} className="h-11 flex-1 justify-center after:hidden lg:h-10 lg:flex-none lg:text-[13px]">
    {label}
  </TabTrigger>
);
