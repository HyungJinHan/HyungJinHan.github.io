import type { TFunction } from "i18next";

/** 블로그 설정의 묶음. 왼쪽 칸과 설정 화면이 같은 순서로 쓴다 */
export const settingsGroups = (t: TFunction) => [t("기본", { context: "settings" }), t("공유 그림과 아이콘"), t("글 아래"), t("광고와 검색")];
