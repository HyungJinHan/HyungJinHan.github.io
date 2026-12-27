"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useCurrentPath } from "@/hooks/use-navigation";
import { samePath } from "@/lib/posts/find";
import { postsIn, toYears } from "@/lib/posts/terms";
import { useShell } from "./shell-context";
import { SIDE_PLACE, SideFrame } from "./side-frame";
import { SideEmpty, SideRow } from "./side-list";
import { SideSection } from "./side-section";

const ARCHIVE = "/archives/";
const MONTHS = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"];
/** 처음에 펼쳐 두는 해의 수 */
const OPEN_YEARS = 2;

/** 해마다 접고 펴는 달 목록. 누르면 아카이브 화면의 그 달로 간다 */
export function SideArchive() {
  const { t } = useTranslation();
  const { folders } = useShell();
  const isHere = samePath(ARCHIVE, useCurrentPath());
  const [picked, setPicked] = useState("");
  const years = useMemo(() => toYears(folders.flatMap(postsIn)), [folders]);
  return (
    <SideFrame title={t("아카이브")} className={SIDE_PLACE}>
      {years.map(({ year, count, months }, index) => (
        <SideSection key={year} title={year} summary={t("글 {{count}}", { count })} defaultOpen={index < OPEN_YEARS}>
          <div className="pb-2">
            {months.map(({ id, month, count }) => (
              <SideRow
                key={id}
                href={`${ARCHIVE}#${id}`}
                icon={<Icon name="calendar" size={14} className="shrink-0 text-text-dim" />}
                count={count}
                indent={34}
                isCurrent={isHere && picked === id}
                onClick={() => setPicked(id)}
              >
                {t(MONTHS[month - 1])}
              </SideRow>
            ))}
          </div>
        </SideSection>
      ))}
      {years.length === 0 && <SideEmpty>{t("아직 쓴 글이 없습니다.")}</SideEmpty>}
    </SideFrame>
  );
}
