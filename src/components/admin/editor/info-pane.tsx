"use client";

import { useId, useState, type ComponentProps, type KeyboardEvent } from "react";
import { Icon } from "@/components/icons";
import { Switch } from "@/components/ui/switch";
import type { PostDocument } from "@/lib/admin/document";
import { toImageUrl } from "@/lib/admin/preview";
import { postPath } from "@/lib/posts/paths";
import { cn } from "@/lib/utils";

const FIELD =
  "w-full rounded border border-field-line bg-field px-2.5 text-base text-text-strong outline-none placeholder:text-text-dim focus:border-accent lg:text-sm";

const SWITCHES = [
  { key: "pin", label: "맨 위에 고정", help: "홈 목록 맨 위에 둡니다" },
  { key: "math", label: "수식 사용", help: "$n - 1$ 같은 수식을 그립니다" },
  { key: "mermaid", label: "다이어그램 사용", help: "mermaid 코드를 그림으로 바꿉니다" },
] as const;

type InfoPaneProps = {
  document: PostDocument;
  /** 블로그에 나온 글은 주소를 바꾸지 않는다 */
  isAddressFixed: boolean;
  onChange: (change: Partial<PostDocument>) => void;
};

export function InfoPane({ document, isAddressFixed, onChange }: InfoPaneProps) {
  const { title, description, slug, categories, tags, image } = document;
  const [main = "", sub = "", ...rest] = categories;
  const setCategories = (...names: string[]) => {
    while (names.at(-1) === "") names.pop();
    onChange({ categories: names });
  };
  return (
    <div className="thin-scroll h-full overflow-x-hidden overflow-y-auto px-5 pt-4 pb-8 lg:px-6 lg:pt-[18px]">
      <TextField label="제목" placeholder="글 제목" value={title} onValue={(value) => onChange({ title: value })} />
      <TextField
        label="설명"
        placeholder="목록과 검색 결과에 나오는 한 줄"
        value={description}
        onValue={(value) => onChange({ description: value })}
      />
      {isAddressFixed ? (
        <div className="mb-3.5 text-[13px] text-text-dim">
          주소
          <div className="mt-[5px] font-mono text-sm text-text">{decodeURI(postPath(slug))}</div>
          <p className="mt-[3px] text-xs">발행한 글은 검색 결과와 댓글이 끊기지 않게 주소를 바꾸지 않습니다.</p>
        </div>
      ) : (
        <TextField
          label="주소"
          placeholder="영어로 짧게. 예: binary-search"
          autoCapitalize="off"
          spellCheck={false}
          value={slug}
          onValue={(value) => onChange({ slug: value })}
        />
      )}
      <div className="flex gap-3">
        <TextField label="큰 카테고리" placeholder="Computer Science" value={main} onValue={(value) => setCategories(value, sub, ...rest)} />
        <TextField label="작은 카테고리" placeholder="Data Structure" value={sub} onValue={(value) => setCategories(main, value, ...rest)} />
      </div>
      <TagField tags={tags} onChange={(next) => onChange({ tags: next })} />
      {image && (
        <div className="mb-4 text-[13px] text-text-dim">
          대표 이미지
          <img
            src={toImageUrl(image.path)}
            alt={image.alt}
            className="mt-[5px] h-[130px] w-full rounded-md border bg-white object-contain"
          />
        </div>
      )}
      <SwitchRow
        label="공개"
        help="끄면 블로그에 나오지 않습니다. 저장소가 공개라 GitHub에서는 볼 수 있습니다"
        checked={document.published}
        // 공개하는 글은 다 쓴 글이다. done 이 false 로 남으면 홈 목록에서 빠진다
        onChange={(published) => onChange(published ? { published, done: true } : { published })}
      />
      {!document.published && (
        <SwitchRow
          label="작성 중"
          help="목록에서 다 써 두고 숨긴 글과 구분합니다"
          checked={!document.done}
          onChange={(writing) => onChange({ done: !writing })}
        />
      )}
      {SWITCHES.map(({ key, label, help }) => (
        <SwitchRow key={key} label={label} help={help} checked={document[key]} onChange={(checked) => onChange({ [key]: checked })} />
      ))}
    </div>
  );
}

type TextFieldProps = Omit<ComponentProps<"input">, "onChange"> & { label: string; onValue: (value: string) => void };

const TextField = ({ label, onValue, ...props }: TextFieldProps) => (
  <label className="mb-3.5 block flex-1 text-[13px] text-text-dim">
    {label}
    <input type="text" {...props} onChange={(event) => onValue(event.target.value)} className={cn(FIELD, "mt-[5px] block h-11 lg:h-8")} />
  </label>
);

function TagField({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const [text, setText] = useState("");
  const add = () => {
    const name = text.trim();
    if (name && !tags.includes(name)) onChange([...tags, name]);
    setText("");
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    add();
  };
  return (
    <div className="mb-3.5 text-[13px] text-text-dim">
      태그
      <div className="mt-[5px] flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span key={tag} className="flex h-9 items-center rounded border border-field-line pl-2.5 text-text lg:h-7">
            {tag}
            <button
              type="button"
              aria-label={`${tag} 태그 빼기`}
              onClick={() => onChange(tags.filter((item) => item !== tag))}
              className="flex h-full w-9 items-center justify-center text-text-dim transition-colors hover:text-text-strong lg:w-[26px]"
            >
              <Icon name="close" size={12} />
            </button>
          </span>
        ))}
        <input
          type="text"
          aria-label="태그 추가"
          placeholder="태그 입력 후 Enter"
          enterKeyHint="done"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          // Enter 를 누르지 않고 다른 곳으로 가도 쓴 태그가 사라지지 않는다
          onBlur={add}
          className={cn(FIELD, "h-9 w-[180px] lg:h-7 lg:w-[150px] lg:text-[13px]")}
        />
      </div>
    </div>
  );
}

function SwitchRow({ label, help, checked, onChange }: { label: string; help: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex min-h-12 items-center gap-3 border-t py-1 lg:min-h-[42px] lg:py-0">
      <label htmlFor={id} className="flex-1 text-[15px] lg:text-sm">
        {label}
        <span id={`${id}-help`} className="block text-xs text-text-dim">
          {help}
        </span>
      </label>
      <Switch id={id} describedBy={`${id}-help`} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
