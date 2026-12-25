"use client";

import { useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { FIELD } from "./field";

export function TagField({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const { t } = useTranslation();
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
      {t("태그")}
      <div data-part="tags" className="mt-[5px] flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span key={tag} className="flex h-9 items-center rounded border border-field-line pl-2.5 text-text lg:h-7">
            {tag}
            <button
              type="button"
              aria-label={t("{{tag}} 태그 빼기", { tag })}
              onClick={() => onChange(tags.filter((item) => item !== tag))}
              className="flex h-full w-9 items-center justify-center text-text-dim transition-colors hover:text-text-strong lg:w-[26px]"
            >
              <Icon name="close" size={12} />
            </button>
          </span>
        ))}
        <input
          type="text"
          aria-label={t("태그 추가")}
          placeholder={t("태그 입력 후 Enter")}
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
