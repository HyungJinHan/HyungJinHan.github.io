"use client";

import { RadioGroup } from "radix-ui";
import { useState, type FormEvent, type ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import { GitHubIcon, Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { template } from "@/config/template";
import { useCopied } from "@/hooks/use-copied";
import { useTurnstile } from "@/hooks/use-turnstile";
import { hasServer, KINDS, LIMIT, newIssueUrl, sendContact, type Kind, type SendError } from "@/lib/template/contact";
import { FIELD } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/** 문의 서버는 설명 사이트에서 온 것만 받으므로 로컬에서는 올리지 않는다 */
const isLocal = process.env.NODE_ENV === "development";

type Problem = SendError | "local" | "too_long";

const ERRORS: Record<Problem, string> = {
  local: "로컬에서는 올리지 않습니다. 배포한 사이트에서 올릴 수 있습니다.",
  too_long: "내용이 길어 GitHub로 넘길 수 없습니다. 조금 줄이고 나머지는 GitHub에서 이어서 적어 주세요.",
  not_human: "사람이 보낸 것인지 확인하지 못했습니다. 잠시 뒤 다시 눌러 주세요.",
  failed: "올리지 못했습니다. 적은 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.",
};

type ContactFormProps = {
  /** 고를 수 있는 버전 */
  versions?: string[];
  /** 글 관리에서 쓰고 있는 버전. 로그인 정보를 다루는 화면이라 사람인지 확인하는 바깥 스크립트를 부르지 않고 GitHub 계정으로만 올린다 */
  installed?: string;
};

/** 다른 화면에 다녀와도 적던 문의가 남아 있게 한다. 새로고침하면 비운다 */
const EMPTY = { kind: "bug" as Kind, title: "", body: "" };
let written = EMPTY;

export function ContactForm(props: ContactFormProps) {
  const [sentUrl, setSentUrl] = useState<string>();
  return (
    <div className="max-w-[640px] break-keep">
      {sentUrl ? <Sent url={sentUrl} onAgain={() => setSentUrl(undefined)} /> : <Form {...props} onSent={setSentUrl} />}
    </div>
  );
}

function Form({ versions = [], installed, onSent }: ContactFormProps & { onSent: (url: string) => void }) {
  const { t } = useTranslation();
  const [{ kind, title, body }, setWritten] = useState(written);
  const write = (part: Partial<typeof EMPTY>) => setWritten((written = { ...written, ...part }));
  const [picked, setPicked] = useState<string>();
  const [status, setStatus] = useState<"idle" | "sending" | Problem>("idle");
  const isGitHubOnly = installed !== undefined || !hasServer;
  const { box, getToken, renew } = useTurnstile(!isGitHubOnly && !isLocal ? template.turnstileKey : "");
  const version = installed ?? picked ?? versions[0];
  const isReady = title.trim() !== "" && body.trim() !== "";

  const contact = { kind, title: title.trim(), body: body.trim(), version };

  const openGitHub = () => {
    const url = newIssueUrl(contact);
    if (url) open(url, "_blank", "noopener");
    setStatus(url ? "idle" : "too_long");
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isReady || status === "sending") return;
    if (isGitHubOnly) return openGitHub();
    if (isLocal) return setStatus("local");
    setStatus("sending");
    const token = await getToken();
    const result = token ? await sendContact(contact, token) : { error: "not_human" as const };
    if ("url" in result) {
      written = EMPTY;
      return onSent(result.url);
    }
    renew();
    setStatus(result.error);
  };

  return (
    <form onSubmit={submit}>
      <h1 className="mb-1.5 text-[26px] leading-[1.3] font-medium text-heading lg:text-[28px]">{t("문의하기")}</h1>
      <p className="mb-6 text-[15px] text-text-dim">
        {t("잘 안 되는 것, 있으면 좋겠는 것, 궁금한 것을 적어 주세요.")} {!isGitHubOnly && t("GitHub 계정이 없어도 됩니다.")}
      </p>
      <div className="space-y-5">
        <div>
          <Label>{t("종류")}</Label>
          <RadioGroup.Root
            aria-label={t("종류")}
            value={kind}
            onValueChange={(value) => write({ kind: value as Kind })}
            className="flex rounded-md border border-field-line bg-field p-0.5"
          >
            {Object.entries(KINDS).map(([value, { name }]) => (
              <RadioGroup.Item
                key={value}
                value={value}
                className="h-[42px] flex-1 rounded text-[15px] text-text-dim transition-colors hover:text-text-strong data-[state=checked]:bg-selected data-[state=checked]:text-text-strong lg:h-[30px] lg:text-sm"
              >
                {t(name)}
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
        </div>
        <label className="block">
          <Label>{t("제목")}</Label>
          <input
            type="text"
            required
            maxLength={LIMIT.title}
            value={title}
            onChange={(event) => write({ title: event.target.value })}
            placeholder={t(KINDS[kind].title)}
            className={FIELD}
          />
        </label>
        <label className="block">
          <Label>{t("내용")}</Label>
          <textarea
            required
            maxLength={LIMIT.body}
            value={body}
            onChange={(event) => write({ body: event.target.value })}
            placeholder={t(KINDS[kind].body)}
            className={cn(FIELD, "h-auto min-h-[150px] py-2.5 leading-relaxed lg:h-auto lg:min-h-[170px]")}
          />
        </label>
        {installed ? (
          <div>
            <Label>{t("쓰고 있는 버전")}</Label>
            <span className="font-mono text-base text-text lg:text-sm">{installed}</span>
          </div>
        ) : (
          <label className="block">
            <Label>{t("쓰고 있는 버전")}</Label>
            <span className="relative block lg:w-[220px]">
              <select value={version} onChange={(event) => setPicked(event.target.value)} className={cn(FIELD, "appearance-none pr-9 font-mono")}>
                {versions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <Icon name="chevron" size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rotate-90 text-text-dim" />
            </span>
          </label>
        )}
      </div>
      <p className="mt-[22px] mb-3.5 flex gap-[9px] text-[15px] leading-relaxed lg:text-sm">
        <Icon name="eye" size={16} className="mt-1 shrink-0 text-syntax-number" />
        <span>
          <Trans i18nKey="문의는 GitHub에 <b>공개로</b> 올라갑니다. 이메일이나 비밀번호는 적지 마세요." components={{ b: <b className="text-text-strong" /> }} />
        </span>
      </p>
      <div ref={box} />
      {status in ERRORS && (
        <p role="alert" className="mb-3.5 text-[15px] text-hash lg:text-sm">
          {t(ERRORS[status as Problem])}
        </p>
      )}
      <div className="flex gap-2 max-lg:flex-col">
        {!isGitHubOnly && (
          <button type="submit" disabled={!isReady || status === "sending"} className={buttonStyle()}>
            {status === "sending" && <Icon name="sync" size={15} className="animate-spin" />}
            {status === "sending" ? t("올리는 중") : t("문의 올리기")}
          </button>
        )}
        <button
          type={isGitHubOnly ? "submit" : "button"}
          onClick={isGitHubOnly ? undefined : openGitHub}
          disabled={!isReady || status === "sending"}
          className={buttonStyle(isGitHubOnly ? "primary" : "outline")}
        >
          <GitHubIcon size={16} />{t("내 GitHub 계정으로 올리기")}
        </button>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-text-dim lg:text-[13px]">
        {t("내 계정으로 올리면 답글이 달릴 때 GitHub가 알려 줍니다. 적은 내용이 채워진 GitHub 화면이 열립니다.")}
      </p>
    </form>
  );
}

const Label = ({ children }: { children: ReactNode }) => <span className="mb-[7px] block text-[15px] font-medium text-text-strong lg:text-sm">{children}</span>;

function Sent({ url, onAgain }: { url: string; onAgain: () => void }) {
  const { t } = useTranslation();
  const { copied, copy } = useCopied();
  return (
    <div role="status" className="pt-7 lg:pt-10">
      <div className="flex size-14 items-center justify-center rounded-full bg-syntax-string/16 text-syntax-string">
        <Icon name="check" size={28} />
      </div>
      <h1 className="mt-[18px] mb-2 text-2xl font-medium text-heading">{t("문의를 올렸습니다")}</h1>
      <p className="text-[15px] leading-[1.7]">{t("답글은 아래 주소에 달립니다. 나중에 다시 보려면 주소를 저장해 두세요.")}</p>
      <div className="mt-[18px] mb-[22px] flex items-center rounded border border-field-line bg-field pl-3 font-mono text-[13px] text-text-strong">
        <span className="min-w-0 flex-1 py-2.5 wrap-anywhere">{url.replace("https://", "")}</span>
        <button
          type="button"
          aria-label={copied ? t("복사함") : t("주소 복사")}
          title={t("주소 복사")}
          onClick={() => copy(url)}
          className="flex size-11 items-center justify-center text-text-dim transition-colors hover:text-text-strong lg:size-9"
        >
          <Icon name={copied ? "check" : "copy"} size={15} />
        </button>
      </div>
      <div className="flex gap-2 max-lg:flex-col">
        <a href={url} target="_blank" rel="noopener noreferrer" className={buttonStyle()}>
          <Icon name="external" size={15} />
          {t("GitHub에서 보기")}
        </a>
        <button type="button" onClick={onAgain} className={buttonStyle("outline")}>
          {t("하나 더 쓰기")}
        </button>
      </div>
    </div>
  );
}
