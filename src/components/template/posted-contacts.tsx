"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { template, templateLinks } from "@/config/template";
import { formatDate } from "@/lib/posts/date";
import { fetchPosted, type PostedContact } from "@/lib/template/contact";
import { cn } from "@/lib/utils";

/** 문의하기 옆에 보이는 수와 목록 화면에 보이는 수 */
const RECENT_LIMIT = 3;
const LIST_LIMIT = 15;

/** 읽는 동안은 undefined, 읽지 못하면 null */
function usePosted() {
  const [contacts, setContacts] = useState<PostedContact[] | null>();
  useEffect(() => {
    fetchPosted().then(setContacts, () => setContacts(null));
  }, []);
  return contacts;
}

const issueLink = ({ number }: PostedContact) => ({ href: `https://github.com/${template.repo}/issues/${number}`, target: "_blank", rel: "noopener noreferrer" });

const MORE = "flex h-[52px] items-center justify-between border-b px-1 text-[15px] text-link transition-colors hover:bg-hover";

function State({ kind, isClosed, comments }: PostedContact) {
  const { t } = useTranslation();
  return (
    <span className="mt-0.5 flex gap-2 text-xs text-text-dim">
      {t(kind)}
      {isClosed && <span className="text-syntax-string">{t("해결됨")}</span>}
      {comments > 0 && <span>{t("답글 {{count}}", { count: comments })}</span>}
    </span>
  );
}

/** 최근에 올라온 문의. 받지 못했거나 하나도 없으면 보이지 않는다 */
export function RecentContacts({ listHref = "/contact/list/" }: { listHref?: string }) {
  const { t } = useTranslation();
  const contacts = usePosted();
  if (!contacts?.length) return null;
  // Link 는 # 만 바뀐 것을 알리지 않아 글 관리의 화면이 바뀌지 않는다
  const ListLink = listHref.startsWith("#") ? "a" : Link;
  return (
    <section>
      <h2 className="mb-3 text-[15px] font-bold text-heading lg:text-[13px]">{t("최근 문의")}</h2>
      {contacts.slice(0, RECENT_LIMIT).map((contact) => (
        <a key={contact.number} {...issueLink(contact)} className="group block py-2.5 lg:py-[7px]">
          <span className="block text-[15px] break-keep text-link group-hover:underline lg:text-[13px]">{contact.title}</span>
          <State {...contact} />
        </a>
      ))}
      <ListLink href={listHref} className={cn(MORE, "mt-2 border-t lg:h-9 lg:text-[13px]")}>
        {t("전체 문의 보기")}
        <Icon name="chevron" size={14} />
      </ListLink>
    </section>
  );
}

/** 문의 목록의 제목과 설명 */
export function ContactListTitle() {
  const { t } = useTranslation();
  return (
    <>
      <h1 className="mb-1.5 text-[26px] leading-[1.3] font-medium text-heading lg:text-[28px]">{t("문의 목록")}</h1>
      <p className="mb-6 text-[15px] text-text-dim lg:mb-7">{t("올라온 문의입니다. 누르면 GitHub에서 답을 볼 수 있습니다.")}</p>
    </>
  );
}

/** 찾는 문의가 없을 때 새로 묻는 곳 */
export function AskLink({ href = "/contact/" }: { href?: string }) {
  const { t } = useTranslation();
  const ContactLink = href.startsWith("#") ? "a" : Link;
  return (
    <>
      <h2 className="mb-3 text-[15px] font-bold text-heading lg:text-[13px]">{t("찾는 문의가 없나요?")}</h2>
      <ContactLink href={href} className="inline-flex items-center gap-[7px] py-2 text-[15px] text-link hover:underline lg:py-0 lg:text-[13px]">
        <Icon name="talk" size={15} />
        {t("문의하기")}
      </ContactLink>
    </>
  );
}

/** 올라온 문의 목록. 더 오래된 것은 GitHub 에서 본다 */
export function ContactList() {
  const { t } = useTranslation();
  const contacts = usePosted();
  if (contacts === undefined) return <p className="text-text-dim">{t("문의를 불러오는 중입니다.")}</p>;
  const isOver = !contacts || contacts.length > LIST_LIMIT;
  return (
    <>
      {!contacts && <p className="mb-5 text-text-dim">{t("문의를 불러오지 못했습니다. GitHub에서는 볼 수 있습니다.")}</p>}
      {contacts?.length === 0 && <p className="text-text-dim">{t("아직 올라온 문의가 없습니다.")}</p>}
      <ul className="divide-y border-y empty:hidden">
        {contacts?.slice(0, LIST_LIMIT).map((contact) => (
          <li key={contact.number}>
            <a {...issueLink(contact)} className="flex min-h-[64px] items-center gap-4 px-1 py-2.5 transition-colors hover:bg-hover active:bg-selected lg:px-2">
              <span className="min-w-0 flex-1">
                <span className="block leading-[1.4] break-keep text-link lg:text-[15px]">{contact.title}</span>
                <State {...contact} />
              </span>
              <time dateTime={contact.createdAt} className="shrink-0 text-[13px] text-text-dim">
                {formatDate(new Date(contact.createdAt))}
              </time>
            </a>
          </li>
        ))}
      </ul>
      {isOver && (
        <a href={templateLinks.contacts} target="_blank" rel="noopener noreferrer" className={cn(MORE, "lg:h-10 lg:px-2", !contacts && "border-t")}>
          {t(contacts ? "이전 문의는 GitHub에서 보기" : "GitHub에서 문의 보기")}
          <Icon name="external" size={15} />
        </a>
      )}
    </>
  );
}
