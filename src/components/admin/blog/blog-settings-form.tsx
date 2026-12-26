"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Switch } from "@/components/ui/switch";
import { admin } from "@/config/admin";
import { hasAds, readComments, type BlogForm, type Field as FieldName } from "@/lib/admin/blog-form";
import { LANGUAGES, type Language } from "@/lib/languages";
import { cn } from "@/lib/utils";
import { FIELD } from "../editor/field";
import { Note } from "./note";
import { PicturesField } from "./pictures-field";

type FormProps = { form: BlogForm; /** 잘못 적은 칸과 그 까닭 */ mistakes: Partial<Record<FieldName, string>>; token: string; onExpire: () => void; onChange: (change: Partial<BlogForm>) => void };

export function BlogSettingsForm({ form, mistakes, token, onExpire, onChange }: FormProps) {
  const { t } = useTranslation();
  return (
    <>
      <Heading isFirst>{t("기본", { context: "settings" })}</Heading>
      <Field label={t("블로그 제목")} value={form.title} problem={mistakes.title} onValue={(title) => onChange({ title })} />
      <Field
        label={t("블로그 소개")}
        help={t("검색 결과와 메신저에 함께 나옵니다.")}
        value={form.description}
        problem={mistakes.description}
        onValue={(description) => onChange({ description })}
      />
      <LanguagesField languages={form.languages} onChange={(languages) => onChange({ languages })} />

      <Heading>{t("공유 그림과 아이콘")}</Heading>
      <PicturesField form={form} token={token} onExpire={onExpire} onChange={onChange} />

      <Heading>{t("글 아래")}</Heading>
      <SwitchField
        label={t("댓글")}
        help={t("방문자가 GitHub 계정으로 씁니다. 댓글은 내 저장소에 쌓입니다.")}
        checked={form.hasComments}
        onChange={(hasComments) => onChange({ hasComments })}
      >
        {form.hasComments && <CommentsField code={form.commentCode} onChange={(commentCode) => onChange({ commentCode })} />}
      </SwitchField>
      <SwitchField
        label={t("조회수")}
        help={t("글마다 몇 번 봤는지 보여 줍니다. myhits.vercel.app이 셉니다.")}
        checked={form.viewCounter}
        onChange={(viewCounter) => onChange({ viewCounter })}
      />

      <Heading>{t("광고와 검색")}</Heading>
      <Field
        label={t("구글 애드센스 번호")}
        help={t("승인받은 뒤 적습니다. ads.txt 파일도 함께 만듭니다.")}
        placeholder="ca-pub-0000000000000000"
        autoCapitalize="off"
        spellCheck={false}
        value={form.adsenseClient}
        problem={mistakes.adsenseClient}
        onValue={(adsenseClient) => onChange({ adsenseClient })}
      />
      <div className="mb-4 border-b">
        <SwitchField
          label={t("광고 차단 안내")}
          help={[t("광고를 막아 둔 방문자에게 글을 가리지 않고 한 번 부탁합니다. 닫으면 일주일 동안 나오지 않습니다."), !hasAds(form) && t("애드센스 번호를 적으면 켤 수 있습니다.")].filter(Boolean).join(" ")}
          checked={hasAds(form) && Boolean(form.adBlockNotice)}
          disabled={!hasAds(form)}
          onChange={(adBlockNotice) => onChange({ adBlockNotice })}
        />
      </div>
      <Field
        label={t("구글 검색 확인")}
        help={t("서치 콘솔에서 «HTML 태그»로 받은 줄을 그대로 붙여넣으면 됩니다.")}
        placeholder={'<meta name="google-site-verification" … />'}
        autoCapitalize="off"
        spellCheck={false}
        value={form.googleVerification}
        problem={mistakes.googleVerification}
        onValue={(googleVerification) => onChange({ googleVerification })}
      />
      <Field
        label={t("네이버 검색 확인")}
        help={t("서치어드바이저에서 «HTML 태그»로 받은 줄을 그대로 붙여넣으면 됩니다.")}
        placeholder={'<meta name="naver-site-verification" … />'}
        autoCapitalize="off"
        spellCheck={false}
        value={form.naverVerification}
        problem={mistakes.naverVerification}
        onValue={(naverVerification) => onChange({ naverVerification })}
      />

      <p className="mt-6 border-t pt-3.5 text-sm leading-relaxed text-text-dim lg:text-[13px]">
        <Trans
          i18nKey="블로그 주소와 로그인 서버는 잘못 바꾸면 글 관리에 들어올 수 없어 <code>src/config</code> 폴더의 파일에서만 바꿉니다."
          components={{ code: <code className="font-mono text-xs" /> }}
        />
      </p>
    </>
  );
}

const Heading = ({ isFirst, children }: { isFirst?: boolean; children: ReactNode }) => (
  <h2 className={cn("mb-3 text-lg font-bold text-text-strong lg:mb-2.5 lg:text-[17px]", !isFirst && "mt-7.5 lg:mt-7")}>{children}</h2>
);

type FieldProps = Omit<ComponentProps<"input">, "onChange"> & { label: string; help?: string; problem?: string; onValue: (value: string) => void };

/** 잘못 적으면 설명이 있던 자리에 까닭을 보인다 */
function Field({ label, help, problem, onValue, ...props }: FieldProps) {
  const id = useId();
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-[15px] lg:text-sm">
        {label}
      </label>
      <input
        id={id}
        type="text"
        aria-invalid={problem !== undefined}
        aria-describedby={`${id}-note`}
        {...props}
        onChange={(event) => onValue(event.target.value)}
        className={cn(FIELD, "block h-[46px] px-3 lg:h-9", problem && "border-hash")}
      />
      <Note id={`${id}-note`} problem={problem}>
        {help}
      </Note>
    </div>
  );
}

/** 맨 앞의 언어로 블로그를 만든다. 고른 차례를 지켜 처음 보일 언어를 바꿀 수 있게 한다 */
function LanguagesField({ languages, onChange }: { languages: Language[]; onChange: (languages: Language[]) => void }) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} aria-describedby={`${id}-note`}>
      <p id={id} className="mb-1.5 text-[15px] lg:text-sm">
        {t("화면 언어")}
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
        {t("둘 이상 고르면 방문자가 언어를 바꿀 수 있습니다. 글은 번역 파일을 둔 것만 바뀝니다.")}{" "}
        {t("처음에는 먼저 고른 {{language}}로 보입니다.", { language: LANGUAGES[languages[0]].name })}
      </Note>
    </div>
  );
}

type SwitchFieldProps = { label: string; help: string; checked: boolean; disabled?: boolean; onChange: (checked: boolean) => void; children?: ReactNode };

function SwitchField({ label, help, checked, disabled, onChange, children }: SwitchFieldProps) {
  const id = useId();
  return (
    <div className="border-t">
      <div className="flex items-center gap-4 py-3">
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="block text-base font-medium text-text-strong lg:text-[15px]">
            {label}
          </label>
          <p id={`${id}-help`} className="mt-0.5 text-sm leading-relaxed text-text-dim lg:text-[13px]">
            {help}
          </p>
        </div>
        <Switch id={id} describedBy={`${id}-help`} checked={checked} disabled={disabled} onCheckedChange={onChange} />
      </div>
      {children}
    </div>
  );
}

const ExternalLink = ({ href, children }: { href: string; children?: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener" className="text-link hover:underline">
    {children}
    <Icon name="external" size={13} className="ml-1 inline align-[-1px]" />
  </a>
);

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
        className={cn(FIELD, "block h-[168px] resize-none px-3 py-2.5 font-mono leading-[1.7] lg:text-[13px]", problem && "border-hash")}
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
