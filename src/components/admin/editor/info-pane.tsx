"use client";

import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { countNames } from "@/lib/admin/category-names";
import { countTags, type Used } from "@/lib/admin/tag-names";
import { googleStats, NAVER_STATS } from "@/lib/admin/search-stats";
import type { PostDocument } from "@/lib/admin/document";
import type { EditPart } from "@/lib/admin/route";
import { postPath } from "@/lib/posts/paths";
import { ExternalLink } from "@/components/ui/external-link";
import { CategoryField } from "./category-field";
import { CoverField } from "./cover-field";
import { SwitchRow } from "./switch-row";
import { TagField } from "./tag-field";
import { TextField } from "./text-field";

const SWITCHES = [
  { key: "pin", label: "맨 위에 고정", help: "홈 목록 맨 위에 둡니다" },
  { key: "math", label: "수식 사용", help: "$n - 1$ 같은 수식을 그립니다" },
  { key: "mermaid", label: "다이어그램 사용", help: "mermaid 코드를 그림으로 바꿉니다" },
] as const;

type InfoPaneProps = {
  document: PostDocument;
  /** 이미 쓴 카테고리와 태그를 모을 글 */
  used: Used[];
  /** 열면서 바로 채울 항목 */
  focusOn?: EditPart;
  /** 글이 아니라 틀. 새 글에 옮겨지는 것만 적는다 */
  isStarter: boolean;
  /** 블로그에 나온 글은 주소를 바꾸지 않는다 */
  isAddressFixed: boolean;
  onChange: (change: Partial<PostDocument>) => void;
  onCover: (files?: File[]) => void;
};

export function InfoPane({ document, used, focusOn, isStarter, isAddressFixed, onChange, onCover }: InfoPaneProps) {
  const { t } = useTranslation();
  const { title, description, slug, categories, tags, image } = document;
  const [main = "", sub = "", ...rest] = categories;
  const usedCategories = useMemo(() => used.map((post) => post.categories), [used]);
  const usedTags = useMemo(() => countTags(used, main, sub), [used, main, sub]);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (focusOn) box.current?.querySelector<HTMLElement>(`[data-part="${focusOn}"] :is(button, input)`)?.focus();
  }, [focusOn]);
  const setCategories = (...names: string[]) => {
    while (names.at(-1) === "") names.pop();
    onChange({ categories: names });
  };
  return (
    <div ref={box} className="h-full overflow-x-hidden overflow-y-auto px-5 pt-4 pb-8 lg:px-6 lg:pt-[18px]">
      {isStarter && <p className="mb-3.5 text-[13px] leading-relaxed break-keep text-text-dim">{t("여기에 적은 것과 본문이 새 글에 채워집니다. 틀은 블로그에 나오지 않지만, 저장소가 공개라 GitHub에서는 볼 수 있습니다.")}</p>}
      <TextField label={isStarter ? t("틀 이름") : t("제목")} placeholder={isStarter ? t("새 글을 쓸 때 고르는 이름") : t("글 제목")} value={title} onValue={(value) => onChange({ title: value })} />
      <TextField
        label={t("설명")}
        placeholder={t("목록과 검색 결과에 나오는 한 줄")}
        value={description}
        onValue={(value) => onChange({ description: value })}
      />
      {isStarter ? null : isAddressFixed ? (
        <div className="mb-3.5 text-[13px] text-text-dim">
          {t("주소")}
          <div className="mt-[5px] font-mono text-sm text-text">{decodeURI(postPath(slug))}</div>
          <p className="mt-[3px] text-xs">{t("공개한 글은 검색 결과와 댓글이 끊기지 않게 주소를 바꾸지 않습니다.")}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 lg:mt-2">
            {t("검색 실적")}
            <ExternalLink href={googleStats(postPath(slug))} className="flex h-11 items-center lg:h-auto">{t("구글")}</ExternalLink>
            <ExternalLink href={NAVER_STATS} className="flex h-11 items-center lg:h-auto">{t("네이버")}</ExternalLink>
          </p>
        </div>
      ) : (
        <TextField
          label={t("주소")}
          placeholder={t("영어로 짧게. 예: binary-search")}
          autoCapitalize="off"
          spellCheck={false}
          value={slug}
          onValue={(value) => onChange({ slug: value })}
        />
      )}
      <div className="flex gap-3">
        <CategoryField
          label={t("큰 카테고리")}
          placeholder={t("고르거나 입력")}
          value={main}
          options={countNames(usedCategories)}
          onType={(value) => setCategories(value, sub, ...rest)}
          onChoose={(name, before) => {
            // 전에 고른 작은 카테고리가 새로 고른 것 안에 없으면 비운다
            const canStay = !before || name === before || countNames(usedCategories, name).some((option) => option.name === sub);
            setCategories(name, ...(canStay ? [sub, ...rest] : []));
          }}
        />
        <CategoryField
          label={t("작은 카테고리")}
          placeholder={t("없어도 됩니다")}
          emptyText={main ? t("«{{name}}» 안에는 아직 없습니다. 이름을 입력하면 새로 만듭니다.", { name: main }) : t("큰 카테고리를 먼저 골라 주세요.")}
          canClear
          value={sub}
          options={countNames(usedCategories, main)}
          onType={(value) => setCategories(main, value, ...rest)}
          onChoose={(name) => setCategories(main, name, ...rest)}
        />
      </div>
      <TagField tags={tags} used={usedTags} onChange={(next) => onChange({ tags: next })} />
      <CoverField image={image} onPick={onCover} onRemove={() => onChange({ image: undefined })} />
      {!isStarter && (
        <SwitchRow
          label={t("공개")}
          help={t("끄면 블로그에 나오지 않습니다. 저장소가 공개라 GitHub에서는 볼 수 있습니다")}
          checked={document.published}
          // 공개하는 글은 다 쓴 글이다. done 이 false 로 남으면 홈 목록에서 빠진다
          onChange={(published) => onChange(published ? { published, done: true } : { published })}
        />
      )}
      {!isStarter && !document.published && (
        <SwitchRow
          label={t("작성 중")}
          help={t("목록에서 다 써 두고 숨긴 글과 구분합니다")}
          checked={!document.done}
          onChange={(writing) => onChange({ done: !writing })}
        />
      )}
      {SWITCHES.filter(({ key }) => !isStarter || key !== "pin").map(({ key, label, help }) => (
        <SwitchRow key={key} label={t(label)} help={t(help)} checked={document[key]} onChange={(checked) => onChange({ [key]: checked })} />
      ))}
    </div>
  );
}
