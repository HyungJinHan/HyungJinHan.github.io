"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Bone } from "@/components/state/bone";
import { isClash, join, type Pick } from "@/lib/update/merge";
import { pickKey, toText, type Picks, type ReadBlob, type UpdateFile } from "@/lib/update/plan";
import { DiffView } from "../changes/diff-view";
import { Choice } from "./choice";

type UpdateFileViewProps = { file: UpdateFile; read: ReadBlob; isRevert: boolean; picks: Picks; isLocked: boolean; onPick: (key: string, value: Pick) => void };

/** 고른 파일에서 무엇이 바뀌는지. 겹친 곳이 있으면 먼저 고르게 한다 */
export function UpdateFileView({ file, read, isRevert, picks, isLocked, onPick }: UpdateFileViewProps) {
  const { t } = useTranslation();
  const names = isRevert ? { mine: t("지금 것"), theirs: t("되돌릴 것") } : { mine: t("내 것"), theirs: t("새 버전") };
  if (file.kind === "keep") return <Message>{t("내가 지운 파일이라 다시 만들지 않습니다.")}</Message>;
  if (file.kind === "choose") {
    const key = pickKey(file.path);
    return (
      <Choice
        title={file.theirs ? t("줄마다 합칠 수 없는 파일입니다. 하나를 통째로 고릅니다.") : t("새 버전에서는 없어진 파일입니다. 남길지 지울지 고릅니다.")}
        options={[
          { value: "mine", name: names.mine, detail: file.theirs ? t("지금 블로그에 있는 파일입니다.") : t("파일을 남깁니다.") },
          { value: "theirs", name: names.theirs, detail: file.theirs ? t("새 버전에 들어 있는 파일입니다.") : t("파일을 지웁니다.") },
        ]}
        value={picks[key]}
        isLocked={isLocked}
        onPick={(value) => onPick(key, value)}
      />
    );
  }
  if (file.kind === "merge" && file.parts.some(isClash)) {
    return file.parts.map((part, index) => {
      if (!isClash(part)) return null;
      const key = pickKey(file.path, index);
      return (
        <Choice
          key={key}
          title={t("{{line}}번째 줄입니다. 나머지 바뀐 줄은 알아서 합칩니다.", { line: part.line })}
          options={[
            { value: "mine", name: names.mine, detail: t("지금 블로그에 있는 내용입니다."), lines: part.mine },
            { value: "theirs", name: names.theirs, detail: isRevert ? t("업데이트하기 전의 내용입니다.") : t("새 버전에 들어 있는 내용입니다."), lines: part.theirs },
          ]}
          value={picks[key]}
          isLocked={isLocked}
          onPick={(value) => onPick(key, value)}
        />
      );
    });
  }
  return (
    <>
      <p className="px-4 pb-3 text-[13px] leading-relaxed text-text-dim lg:px-5">
        {file.kind === "merge" ? t("내가 고친 줄은 그대로 두고, 바뀐 줄만 더합니다.") : isRevert ? t("업데이트한 뒤에 고치지 않은 파일이라 그대로 되돌립니다.") : t("내가 고치지 않은 파일이라 그대로 바꿉니다.")}
      </p>
      <Difference key={file.path} file={file} read={read} />
    </>
  );
}

const Message = ({ children }: { children: string }) => <p className="px-4 text-sm leading-relaxed text-text-dim lg:px-5">{children}</p>;

/** 이보다 긴 파일은 화면이 멈추지 않게 보이지 않는다 */
const LONGEST = 200_000;

function Difference({ file, read }: { file: UpdateFile; read: ReadBlob }) {
  const { t } = useTranslation();
  const [texts, setTexts] = useState<{ before: string; after: string } | "unreadable" | "failed">();
  useEffect(() => {
    let stale = false;
    const { mine, theirs } = file;
    Promise.all([
      mine ? read("mine", mine).then(toText) : "",
      file.kind === "merge" ? join(file.parts, () => "mine") : theirs ? read("theirs", theirs).then(toText) : "",
    ]).then(
      ([before, after]) => !stale && setTexts(before === null || after === null || before.length + after.length > LONGEST ? "unreadable" : { before, after }),
      () => !stale && setTexts("failed"),
    );
    return () => {
      stale = true;
    };
  }, [file, read]);
  if (!texts) {
    return (
      <div role="status" aria-label={t("불러오는 중")} className="space-y-2.5 px-4 lg:px-5">
        {[40, 70, 55].map((width) => (
          <Bone key={width} className="h-4" width={width} />
        ))}
      </div>
    );
  }
  if (texts === "unreadable") return <Message>{t("그림이거나 너무 길어서 달라진 부분을 보여 드리지 않습니다.")}</Message>;
  if (texts === "failed") return <Message>{t("파일을 불러오지 못했습니다.")}</Message>;
  return <DiffView {...texts} />;
}
