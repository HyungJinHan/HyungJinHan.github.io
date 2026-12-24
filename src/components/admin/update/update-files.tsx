"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { clashKeys, isWorkflow, type Picks, type UpdateFile } from "@/lib/update/plan";
import { cn } from "@/lib/utils";

const FEW = 3;
const ROW = "flex h-12 w-full items-center gap-2 px-4 text-left text-[15px] transition-colors lg:h-7 lg:px-3.5 lg:text-[13px]";

type Tag = { label: string; color: string };

function tagOf(file: UpdateFile, picks: Picks, needsPermission: boolean): Tag {
  const keys = clashKeys(file);
  if (keys.length) return keys.every((key) => picks[key]) ? { label: "고름", color: "text-code" } : { label: "고르기", color: "text-syntax-number" };
  if (needsPermission && isWorkflow(file)) return { label: "권한 필요", color: "text-syntax-number" };
  if (file.kind === "merge") return { label: "합침", color: "text-link" };
  if (file.kind === "keep") return { label: "지운 채로", color: "text-text-dim" };
  if (!file.mine) return { label: "추가", color: "text-code" };
  return file.theirs ? { label: "수정", color: "text-syntax-number" } : { label: "삭제", color: "text-hash" };
}

export const fileName = (path: string) => path.slice(path.lastIndexOf("/") + 1);

type UpdateFilesProps = { files: UpdateFile[]; picks: Picks; current?: string; isRevert: boolean; needsPermission: boolean; onSelect: (path: string) => void };

export function UpdateFiles({ files, picks, isRevert, needsPermission, ...props }: UpdateFilesProps) {
  const { t } = useTranslation();
  const toChoose = files.filter((file) => clashKeys(file).length > 0);
  const taken = files.filter(({ kind }) => kind === "take");
  // 권한이 필요한 파일은 접어 두지 않는다
  if (needsPermission) taken.sort((a, b) => Number(isWorkflow(b)) - Number(isWorkflow(a)));
  const groups = [
    { name: t("골라야 할 파일"), files: toChoose },
    { name: t("내가 고친 파일"), files: files.filter((file) => file.kind !== "take" && !toChoose.includes(file)) },
    { name: isRevert ? t("되돌아가는 파일") : t("새 버전으로 바뀌는 파일"), files: taken, isLong: true },
  ];
  return groups.map(
    ({ files, ...group }) => files.length > 0 && <Group key={group.name} {...group} {...props} files={files} tagOf={(file) => tagOf(file, picks, needsPermission)} />,
  );
}

type GroupProps = Pick<UpdateFilesProps, "files" | "current" | "onSelect"> & { name: string; isLong?: boolean; tagOf: (file: UpdateFile) => Tag };

function Group({ name, files, isLong, current, onSelect, tagOf }: GroupProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const shown = isLong && !isOpen ? files.slice(0, FEW) : files;
  return (
    <section aria-label={name} className="mt-2 lg:mt-2.5">
      <h2 className="flex h-10 items-center justify-between px-4 text-[13px] font-bold lg:h-[30px] lg:px-3.5">
        {name}
        <span className="font-normal text-text-dim">{files.length}</span>
      </h2>
      <ul>
        {shown.map((file) => {
          const { label, color } = tagOf(file);
          const isCurrent = file.path === current;
          return (
            <li key={file.path}>
              <button
                type="button"
                title={file.path}
                aria-current={isCurrent ? "true" : undefined}
                onClick={() => onSelect(file.path)}
                className={cn(ROW, isCurrent ? "bg-selected text-text-strong" : "hover:bg-hover")}
              >
                <span className="min-w-0 flex-1 truncate">{fileName(file.path)}</span>
                <span className={cn("shrink-0", color)}>{t(label)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {shown.length < files.length && (
        <button type="button" onClick={() => setIsOpen(true)} className={cn(ROW, "text-link hover:bg-hover")}>
          {t("{{count}}개 더 보기", { count: files.length - shown.length })}
        </button>
      )}
    </section>
  );
}
