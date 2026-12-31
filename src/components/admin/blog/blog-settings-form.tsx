"use client";

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { ExternalLink } from "@/components/ui/external-link";
import { Switch } from "@/components/ui/switch";
import { admin } from "@/config/admin";
import { hasAds, readComments, type BlogForm, type Field as FieldName } from "@/lib/admin/blog-form";
import { googleStats, NAVER_STATS } from "@/lib/admin/search-stats";
import { LANGUAGES, type Language } from "@/lib/languages";
import { FIELD } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { FindWord, Found } from "./found";
import { Note } from "./note";
import { IconField, PicturesPreview, ShareImageField, shareHelp } from "./pictures-field";
import { SettingsFinder } from "./settings-finder";
import { settingsGroups } from "./settings-groups";

type FormProps = { form: BlogForm; /** 잘못 적은 칸과 그 까닭 */ mistakes: Partial<Record<FieldName, string>>; token: string; onExpire: () => void; onChange: (change: Partial<BlogForm>) => void };

type Names = { label: string; help: string };
type Item = Names & { node: ReactNode };
type Group = { name: string; items: Item[]; /** 찾을 때는 감추는 것 */ extra?: ReactNode };

const toItem = (label: string, help: string, render: (names: Names) => ReactNode): Item => ({ label, help, node: render({ label, help }) });

export function BlogSettingsForm({ form, mistakes, token, onExpire, onChange }: FormProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const word = query.trim().toLowerCase();
  const isFound = ({ label, help }: Names) => `${label}\n${help}`.toLowerCase().includes(word);

  const names = settingsGroups(t);
  const picture = { form, token, onExpire, onChange };
  const groups: Group[] = [
    {
      name: names[0],
      items: [
        toItem(t("블로그 제목"), "", (names) => <Field {...names} value={form.title} problem={mistakes.title} onValue={(title) => onChange({ title })} />),
        toItem(t("블로그 소개"), t("검색 결과와 메신저에 함께 나옵니다."), (names) => (
          <Field {...names} value={form.description} problem={mistakes.description} onValue={(description) => onChange({ description })} />
        )),
        toItem(
          t("화면 언어"),
          `${t("둘 이상 고르면 방문자가 언어를 바꿀 수 있습니다. 글은 번역 파일을 둔 것만 바뀝니다.")} ${t("처음에는 먼저 고른 {{language}}로 보입니다.", { language: LANGUAGES[form.languages[0]].name })}`,
          (names) => <LanguagesField {...names} languages={form.languages} onChange={(languages) => onChange({ languages })} />,
        ),
      ],
    },
    {
      name: names[1],
      items: [
        toItem(t("공유 그림"), shareHelp(form), (names) => (
          <div className="mb-4.5">
            <ShareImageField {...names} {...picture} />
          </div>
        )),
        toItem(t("아이콘 (파비콘)"), t("정사각형 그림 하나면 됩니다. 브라우저 탭, 검색 결과, 휴대폰 홈 화면에 맞는 크기로 모두 만듭니다."), (names) => (
          <IconField {...names} {...picture} />
        )),
      ],
      extra: <PicturesPreview form={form} />,
    },
    {
      name: names[2],
      items: [
        toItem(t("댓글"), t("방문자가 GitHub 계정으로 씁니다. 댓글은 내 저장소에 쌓입니다."), (names) => (
          <SwitchField {...names} checked={form.hasComments} onChange={(hasComments) => onChange({ hasComments })}>
            {form.hasComments && <CommentsField code={form.commentCode} onChange={(commentCode) => onChange({ commentCode })} />}
          </SwitchField>
        )),
        toItem(t("조회수"), t("글마다 몇 번 봤는지 보여 줍니다. myhits.vercel.app이 셉니다."), (names) => (
          <SwitchField {...names} checked={form.viewCounter} onChange={(viewCounter) => onChange({ viewCounter })} />
        )),
      ],
    },
    {
      name: names[3],
      items: [
        toItem(t("구글 애드센스 번호"), t("승인받은 뒤 적습니다. ads.txt 파일도 함께 만듭니다."), (names) => (
          <Field
            {...names}
            placeholder="ca-pub-0000000000000000"
            autoCapitalize="off"
            spellCheck={false}
            value={form.adsenseClient}
            problem={mistakes.adsenseClient}
            onValue={(adsenseClient) => onChange({ adsenseClient })}
          />
        )),
        toItem(
          t("광고 차단 안내"),
          [t("광고를 막아 둔 방문자에게 글을 가리지 않고 한 번 부탁합니다. 닫으면 일주일 동안 나오지 않습니다."), !hasAds(form) && t("애드센스 번호를 적으면 켤 수 있습니다.")].filter(Boolean).join(" "),
          (names) => (
            <div className="mb-4 border-b">
              <SwitchField {...names} checked={hasAds(form) && Boolean(form.adBlockNotice)} disabled={!hasAds(form)} onChange={(adBlockNotice) => onChange({ adBlockNotice })} />
            </div>
          ),
        ),
        toItem(t("구글 검색 확인"), t("서치 콘솔에서 «HTML 태그»로 받은 줄을 그대로 붙여넣으면 됩니다."), (names) => (
          <Field
            {...names}
            placeholder={'<meta name="google-site-verification" … />'}
            autoCapitalize="off"
            spellCheck={false}
            value={form.googleVerification}
            problem={mistakes.googleVerification}
            onValue={(googleVerification) => onChange({ googleVerification })}
            link={<ExternalLink href={googleStats()}>{t("서치 콘솔에서 검색 실적 보기")}</ExternalLink>}
          />
        )),
        toItem(t("네이버 검색 확인"), t("서치어드바이저에서 «HTML 태그»로 받은 줄을 그대로 붙여넣으면 됩니다."), (names) => (
          <Field
            {...names}
            placeholder={'<meta name="naver-site-verification" … />'}
            autoCapitalize="off"
            spellCheck={false}
            value={form.naverVerification}
            problem={mistakes.naverVerification}
            onValue={(naverVerification) => onChange({ naverVerification })}
            link={<ExternalLink href={NAVER_STATS}>{t("서치어드바이저에서 검색 실적 보기")}</ExternalLink>}
          />
        )),
      ],
    },
  ];
  const shown = groups.map(({ name, items }) => ({ name, isShown: items.some(isFound) }));
  const first = shown.findIndex(({ isShown }) => isShown);

  return (
    <FindWord value={word}>
      <SettingsFinder groups={shown} list={list} query={query} onQuery={setQuery} />
      <div ref={list}>
        {groups.map(({ name, items, extra }, index) => (
          // 찾는 동안에도 적던 것과 올리던 그림이 남게 지우지 않고 감춘다
          <section key={name} aria-label={name} hidden={!shown[index].isShown} className={cn(index !== first && "mt-7.5 lg:mt-7")}>
            <h2 className="mb-3 text-lg font-bold text-text-strong lg:mb-2.5 lg:text-[17px]">{name}</h2>
            {items.map((item) => (
              <div key={item.label} hidden={!isFound(item)}>
                {item.node}
              </div>
            ))}
            {!word && extra}
          </section>
        ))}
      </div>
      {first === -1 && (
        <p role="status" className="py-12 text-center text-[15px] text-text-dim">
          {t("조건에 맞는 설정이 없습니다.")}
        </p>
      )}
      {!word && (
        <p className="mt-6 border-t pt-3.5 text-sm leading-relaxed text-text-dim lg:text-[13px]">
          <Trans
            i18nKey="블로그 주소와 로그인 서버는 잘못 바꾸면 글 관리에 들어올 수 없어 <code>src/config</code> 폴더의 파일에서만 바꿉니다."
            components={{ code: <code className="font-mono text-xs" /> }}
          />
        </p>
      )}
    </FindWord>
  );
}

type FieldProps = Omit<ComponentProps<"input">, "onChange"> & Names & { problem?: string; /** 설명 아래에 두는 바깥 링크 */ link?: ReactNode; onValue: (value: string) => void };

/** 잘못 적으면 설명이 있던 자리에 까닭을 보인다 */
function Field({ label, help, problem, link, onValue, ...props }: FieldProps) {
  const id = useId();
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-[15px] lg:text-sm">
        <Found>{label}</Found>
      </label>
      <input
        id={id}
        type="text"
        aria-invalid={problem !== undefined}
        aria-describedby={`${id}-note`}
        {...props}
        onChange={(event) => onValue(event.target.value)}
        className={cn(FIELD, "block", problem && "border-hash")}
      />
      <Note id={`${id}-note`} problem={problem}>
        {help && <Found>{help}</Found>}
      </Note>
      {link && <p className="mt-1 text-sm max-lg:[&>a]:flex max-lg:[&>a]:h-11 max-lg:[&>a]:items-center lg:text-[13px]">{link}</p>}
    </div>
  );
}

/** 맨 앞의 언어로 블로그를 만든다. 고른 차례를 지켜 처음 보일 언어를 바꿀 수 있게 한다 */
function LanguagesField({ label, help, languages, onChange }: Names & { languages: Language[]; onChange: (languages: Language[]) => void }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} aria-describedby={`${id}-note`}>
      <p id={id} className="mb-1.5 text-[15px] lg:text-sm">
        <Found>{label}</Found>
      </p>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(LANGUAGES) as Language[]).map((language) => {
          const isOn = languages.includes(language);
          return (
            <label key={language} className="flex h-11 cursor-pointer items-center gap-[7px] rounded border border-field-line px-3.5 text-[15px] has-focus-visible:border-accent lg:h-[34px] lg:text-sm">
              <input
                type="checkbox"
                checked={isOn}
                // 하나는 남아야 한다
                disabled={isOn && languages.length === 1}
                onChange={() => onChange(isOn ? languages.filter((item) => item !== language) : [...languages, language])}
                className="size-[15px] accent-primary"
              />
              {LANGUAGES[language].name}
            </label>
          );
        })}
      </div>
      <Note id={`${id}-note`}>
        <Found>{help}</Found>
      </Note>
    </div>
  );
}

type SwitchFieldProps = Names & { checked: boolean; disabled?: boolean; onChange: (checked: boolean) => void; children?: ReactNode };

function SwitchField({ label, help, checked, disabled, onChange, children }: SwitchFieldProps) {
  const id = useId();
  return (
    <div className="border-t">
      <div className="flex items-center gap-4 py-3">
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="block text-base font-medium text-text-strong lg:text-[15px]">
            <Found>{label}</Found>
          </label>
          <p id={`${id}-help`} className="mt-0.5 text-sm leading-relaxed text-text-dim lg:text-[13px]">
            <Found>{help}</Found>
          </p>
        </div>
        <Switch id={id} describedBy={`${id}-help`} checked={checked} disabled={disabled} onCheckedChange={onChange} />
      </div>
      {children}
    </div>
  );
}

/** 네 값을 옮겨 적는 대신 giscus.app 이 만든 코드를 통째로 받는다 */
function CommentsField({ code, onChange }: { code: string; onChange: (code: string) => void }) {
  const { t, i18n } = useTranslation();
  const id = useId();
  const read = readComments(code);
  // 아직 아무것도 넣지 않았으면 잘못한 것이 아니다
  const problem = code.trim() && "problem" in read ? read.problem : undefined;
  const giscus = `https://giscus.app/${i18n.language === "en" ? "" : i18n.language}`;
  return (
    <div className="pb-4">
      <ol className="mb-3 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed marker:text-text-dim lg:text-sm">
        <li>
          <Trans i18nKey="저장소 설정의 Features에서 <page>Discussions</page>를 켭니다." components={{ page: <ExternalLink href={`https://github.com/${admin.repo}/settings`} /> }} />
        </li>
        <li>
          <Trans i18nKey="<page>giscus 앱</page>을 저장소에 설치합니다." components={{ page: <ExternalLink href="https://github.com/apps/giscus" /> }} />
        </li>
        <li>
          <Trans i18nKey="<page>giscus.app</page>에서 저장소와 카테고리를 고르고, 아래쪽에 나온 코드를 붙여넣습니다." components={{ page: <ExternalLink href={giscus} /> }} />
        </li>
      </ol>
      <textarea
        aria-label={t("giscus 코드")}
        aria-invalid={problem !== undefined}
        aria-describedby={`${id}-note`}
        autoCapitalize="off"
        spellCheck={false}
        value={code}
        placeholder={'<script src="https://giscus.app/client.js" …'}
        onChange={(event) => onChange(event.target.value)}
        className={cn(FIELD, "block h-[168px] resize-none py-2.5 lg:h-[168px] font-mono leading-[1.7] lg:text-[13px]", problem && "border-hash")}
      />
      {"comments" in read ? (
        <p id={`${id}-note`} role="status" className="mt-2 flex gap-[7px] text-sm leading-relaxed lg:text-[13px]">
          <Icon name="check" size={15} className="mt-1 shrink-0 text-code lg:mt-[3px]" />
          {t("{{repo}} 저장소의 {{category}} 카테고리에 댓글이 쌓입니다.", { repo: read.comments.repo, category: read.comments.category })}
        </p>
      ) : (
        <Note id={`${id}-note`} problem={problem}>
          {read.problem}
        </Note>
      )}
    </div>
  );
}
