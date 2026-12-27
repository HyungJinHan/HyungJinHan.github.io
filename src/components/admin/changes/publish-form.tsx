"use client";

import { useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type { Blank } from "@/lib/admin/blanks";
import { defaultMessage, groupMessage, isPrivate, isRemovalKind, isSetting, type Change } from "@/lib/admin/changes";
import { isStarter } from "@/lib/admin/drafts";
import type { Checked } from "@/hooks/use-plan";
import { changesPath } from "@/lib/admin/route";
import { isDemo } from "@/lib/admin/demo";
import { t } from "@/lib/i18n";
import { FIELD } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { BlankNotice, Notice, PrivateNotice } from "./notices";

/** 버튼에 적힌 말. 진행 상황의 안내도 이 말을 따라 쓴다 */
export function actionOf(targets: Change[], isPicked: boolean) {
  const [change] = targets;
  if (isPicked) return isDemo ? t("{{count}}개 올려 보기", { count: targets.length }) : t("{{count}}개 올리기", { count: targets.length });
  if (change && isPrivate(change)) return isDemo ? t("비공개로 저장해 보기") : t("비공개로 저장하기");
  if (change && isSetting(change)) return isDemo ? t("적용해 보기") : t("적용하기");
  if (change && isRemovalKind(change.kind)) return isDemo ? t("삭제해 보기") : t("삭제하기");
  if (change && isStarter(change.id)) return isDemo ? t("저장해 보기") : t("저장하기");
  return isDemo ? t("업로드해 보기") : t("업로드하기");
}

function savingOf([change]: Change[], isPicked: boolean) {
  if (isPicked) return t("올리는 중…");
  if (isPrivate(change)) return t("저장하는 중…");
  if (isSetting(change)) return t("적용하는 중…");
  if (isRemovalKind(change.kind)) return t("삭제하는 중…");
  return isStarter(change.id) ? t("저장하는 중…") : t("업로드하는 중…");
}

type PublishFormProps = {
  /** 보고 있는 것 */
  change: Change;
  /** 올릴 것. 담은 것이 없으면 보고 있는 것 하나다 */
  targets: Change[];
  isPicked: boolean;
  /** 올릴 것마다 확인한 결과. 다 확인하기 전에는 undefined */
  results?: Checked[];
  blanks?: Blank[];
  /** 바뀐 것이 여럿이라 골라 담을 수 있다 */
  canPick: boolean;
  isSaving: boolean;
  onPublish: (message: string) => void;
  onMakePublic: () => void;
  children: ReactNode;
};

export function PublishForm({ change, targets, isPicked, results, blanks = [], canPick, isSaving, onPublish, onMakePublic, children }: PublishFormProps) {
  const { t } = useTranslation();
  const box = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState<string>();
  const original = targets.length === 1 ? defaultMessage(targets[0], results?.[0].texts) : groupMessage(targets);
  const message = typed ?? original;
  const problems = targets.flatMap((target, index) => {
    const found = results?.[index].problems ?? [];
    const isElsewhere = target.isStale && target.id !== change.id;
    return (isElsewhere ? [t("그 사이 GitHub의 내용이 바뀌었습니다."), ...found] : found).map((problem) => ({ target, problem }));
  });
  const hidden = targets.filter(isPrivate).length;
  return (
    <div ref={box} tabIndex={-1} className="flex flex-col gap-2 px-4 pt-4 outline-none pb-[18px] lg:px-3.5 lg:pt-0 lg:pb-3.5">
      <label className="block text-[13px] text-text-dim">
        {t("커밋 메시지")}
        <textarea
          value={message}
          onChange={(event) => setTyped(event.target.value)}
          className={cn(FIELD, "field-sizing-content mt-1.5 block h-auto max-h-40 min-h-[76px] resize-none py-2 leading-normal lg:h-auto lg:min-h-16")}
        />
      </label>
      {isPrivate(change) && (
        <PrivateNotice
          isLeaving={change.kind === "edit" && change.post.status === "published"}
          disabled={isSaving || !results}
          onMakePublic={() => {
            onMakePublic();
            // 누른 단추가 사라지므로 초점을 남겨 둔다
            box.current?.focus();
          }}
        />
      )}
      <div className="grid lg:[&>button]:h-8">
        <Button onClick={() => onPublish(message.trim() || original)} disabled={isSaving || !results || problems.length > 0 || targets.some(({ isStale }) => isStale)}>
          {isSaving && !isDemo ? savingOf(targets, isPicked) : actionOf(targets, isPicked)}
        </Button>
      </div>
      {isPicked ? (
        <Hint>
          {t("한 번에 저장하고 한 번만 배포합니다. 담지 않은 것은 올라가지 않습니다.")}
          {hidden > 0 && ` ${t("비공개 글 {{count}}개는 블로그에 나오지 않습니다.", { count: hidden })}`}
        </Hint>
      ) : (
        canPick && <Hint>{t("지금은 보고 있는 것 하나만 올립니다. 여러 개를 함께 올리려면 +를 눌러 담으세요.")}</Hint>
      )}
      {children}
      {problems.length > 0 && (
        <Notice color="border-hash/50">
          <p className="font-bold text-hash">{targets.every(isSetting) ? t("적용하기 전에 고쳐 주세요") : t("업로드하기 전에 고쳐 주세요")}</p>
          <ul className="mt-1 flex flex-col gap-1">
            {problems.map(({ target, problem }) => (
              <li key={`${target.id} ${problem}`} className="wrap-anywhere">
                {targets.length > 1 && (
                  <a href={changesPath(target.id)} className="mr-1.5 text-link">
                    {target.title}
                  </a>
                )}
                {problem}
              </li>
            ))}
          </ul>
        </Notice>
      )}
      {blanks.length > 0 && <BlankNotice id={change.id} blanks={blanks} />}
    </div>
  );
}

const Hint = ({ children }: { children: ReactNode }) => <p className="text-[13px] leading-relaxed break-keep text-text-dim">{children}</p>;
