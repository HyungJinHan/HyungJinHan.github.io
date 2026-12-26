"use client";

import { Popover } from "radix-ui";
import { Fragment, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { BottomPanel } from "@/components/ui/bottom-panel";
import { POPOVER } from "@/components/ui/menu";
import { useIsDesktop } from "@/hooks/use-media";
import { findSame, firstChoice } from "@/lib/admin/category-names";
import { toTagChoices, type TagCount } from "@/lib/admin/tag-names";
import { cn } from "@/lib/utils";
import { ChoiceRow, NoChoice } from "./choice-row";
import { FIELD } from "./field";

type TagFieldProps = { tags: string[]; used: TagCount[]; onChange: (tags: string[]) => void };

/** 이미 쓴 태그를 고르거나 새 이름을 입력한다. 여러 개를 이어서 고를 수 있게 목록을 닫지 않는다 */
export function TagField({ tags, used, onChange }: TagFieldProps) {
  const { t } = useTranslation();
  const Adder = useIsDesktop() ? TagBox : TagPanel;
  return (
    <div className="mb-3.5 text-[13px] text-text-dim">
      {t("태그")}
      <div data-part="tags" className="mt-[5px] flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span key={tag} className="flex h-9 max-w-full items-center rounded border border-field-line pl-2.5 text-text lg:h-7">
            <span className="min-w-0 truncate">{tag}</span>
            <button
              type="button"
              aria-label={t("{{tag}} 태그 빼기", { tag })}
              onClick={() => onChange(tags.filter((item) => item !== tag))}
              className="flex h-full w-9 shrink-0 items-center justify-center text-text-dim transition-colors hover:text-text-strong lg:w-[26px]"
            >
              <Icon name="close" size={12} />
            </button>
          </span>
        ))}
        <Adder tags={tags} used={used} onChange={onChange} />
      </div>
    </div>
  );
}

function useTagChoices({ tags, used, onChange }: TagFieldProps) {
  const [word, setWord] = useState("");
  return {
    word,
    setWord,
    choices: toTagChoices(used, tags, word),
    /** 이미 고른 것을 다시 누르면 뺀다 */
    toggle: (name: string) => {
      onChange(tags.includes(name) ? tags.filter((tag) => tag !== name) : [...tags, name]);
      setWord("");
    },
    /** 입력한 이름을 넣는다 */
    add: () => {
      const name = (findSame(tags.map((tag) => ({ name: tag })), word) ?? findSame(used, word))?.name ?? word.trim();
      if (name && !tags.includes(name)) onChange([...tags, name]);
      setWord("");
    },
  };
}

function TagBox(props: TagFieldProps) {
  const { t } = useTranslation();
  const id = useId();
  const { word, setWord, choices, toggle, add } = useTagChoices(props);
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const list = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (move) {
      event.preventDefault();
      if (!isOpen) return setIsOpen(true);
      const next = active < 0 && move < 0 ? choices.length - 1 : (active + move + choices.length) % Math.max(choices.length, 1);
      setActive(next);
      list.current?.querySelectorAll("[role=option]")[next]?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      const name = isOpen ? choices[active]?.name : undefined;
      // 찾아서 고른 것이 이미 들어 있으면 빼지 않는다
      if (name && !(word.trim() && props.tags.includes(name))) toggle(name);
      else add();
      if (word.trim()) setActive(-1);
    }
  };

  return (
    <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
      <Popover.Anchor asChild>
        <input
          type="text"
          role="combobox"
          aria-label={t("태그 추가")}
          aria-expanded={isOpen}
          aria-controls={id}
          aria-activedescendant={isOpen && choices[active] ? `${id}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder={t("고르거나 입력")}
          value={word}
          onClick={() => setIsOpen(true)}
          onChange={(event) => {
            setWord(event.target.value);
            setIsOpen(true);
            setActive(firstChoice(toTagChoices(props.used, props.tags, ""), event.target.value));
          }}
          onKeyDown={handleKeyDown}
          // Enter 를 누르지 않고 다른 곳으로 가도 쓴 태그가 사라지지 않는다
          onBlur={() => {
            add();
            setIsOpen(false);
            setActive(-1);
          }}
          className={cn(FIELD, "h-7 w-[150px] text-[13px]")}
        />
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          collisionPadding={8}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          // 다른 곳을 누르면 입력칸이 초점을 잃으면서 닫힌다. 입력칸을 다시 누른 것은 바깥이 아니다
          onInteractOutside={(event) => event.preventDefault()}
          // 누르는 동안 입력칸이 초점을 잃으면 목록이 닫힌다
          onMouseDown={(event) => event.preventDefault()}
          className={cn(POPOVER, "max-h-[min(320px,var(--radix-popover-content-available-height))] w-[260px] overflow-y-auto p-[5px]")}
        >
          <div ref={list}>
            <TagList
              id={id}
              choices={choices}
              tags={props.tags}
              active={active}
              onChoose={(name) => {
                toggle(name);
                setActive(-1);
              }}
            />
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function TagPanel(props: TagFieldProps) {
  const { t } = useTranslation();
  const { word, setWord, choices, toggle, add } = useTagChoices(props);
  const [isOpen, setIsOpen] = useState(false);
  const label = t("태그");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    add();
  };
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => {
          setWord("");
          setIsOpen(true);
        }}
        className="flex h-9 items-center gap-1.5 rounded border border-dashed border-field-line px-3 transition-colors active:bg-selected"
      >
        <Icon name="plus" size={12} />
        {t("태그 추가")}
      </button>
      <BottomPanel
        isEditor
        open={isOpen}
        onOpenChange={setIsOpen}
        title={label}
        height={420}
        closeBelow={200}
        tabs={[
          {
            label,
            content: (
              <>
                <form onSubmit={submit} className="shrink-0 px-4 pt-3 pb-2">
                  <input
                    type="text"
                    aria-label={t("찾거나 새 이름 입력")}
                    placeholder={t("찾거나 새 이름 입력")}
                    enterKeyHint="done"
                    autoCapitalize="off"
                    autoComplete="off"
                    spellCheck={false}
                    value={word}
                    onChange={(event) => setWord(event.target.value)}
                    className={cn(FIELD, "h-11")}
                  />
                </form>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(12px+env(safe-area-inset-bottom))]">
                  <TagList choices={choices} tags={props.tags} onChoose={toggle} />
                </div>
              </>
            ),
          },
        ]}
      />
    </>
  );
}

type TagListProps = { id?: string; choices: ReturnType<typeof toTagChoices>; tags: string[]; active?: number; onChoose: (name: string) => void };

function TagList({ id, choices, tags, active, onChoose }: TagListProps) {
  const { t } = useTranslation();
  if (!choices.length) return <NoChoice text={t("아직 없습니다. 이름을 입력하면 새로 만듭니다.")} />;
  return (
    <div id={id} role="listbox" aria-multiselectable aria-label={t("태그")}>
      {choices.map((choice, index) => (
        <Fragment key={choice.kind + choice.name}>
          {choice.group && (
            <p role="presentation" className="px-2.5 pt-2.5 pb-1 text-xs text-text-dim">
              {choice.group === "near" ? t("같은 카테고리에서 쓴 태그") : t("다른 태그")}
            </p>
          )}
          <ChoiceRow id={id && `${id}-${index}`} choice={choice} isChosen={tags.includes(choice.name)} isActive={index === active} onChoose={onChoose} />
        </Fragment>
      ))}
    </div>
  );
}
