"use client";

import { createElement, type ComponentProps } from "react";
import { Trans, useTranslation } from "react-i18next";

type Tag = "a" | "b" | "time";
type Part = { [As in Tag]: { as: As } & ComponentProps<As> }[Tag];

type TProps = {
  /** 같은 말이 자리에 따라 다르게 옮겨질 때 */
  context?: string;
  /** 한국어 문구 */
  k: string;
  values?: Record<string, string | number>;
  /**
   * 문구 안의 <b> 같은 자리에 넣을 것. <b /> 로 넘기지 않는다.
   * 서버 컴포넌트가 넘긴 요소는 화면의 자료가 어떤 크기를 넘는 자리에서 나중에 채울 것(lazy)으로 바뀌고, Trans 는 그것을 그리지 못한다
   */
  parts?: Record<string, Part>;
};

/** 미리 만들어 두는 화면(서버 컴포넌트)에 넣는 문구. 방문자가 언어를 바꾸면 이 자리만 바뀐다 */
export function T({ k, values, parts, context }: TProps) {
  const { t } = useTranslation();
  if (!parts) return t(k, { ...values, context });
  const components = Object.fromEntries(Object.entries(parts).map(([name, { as, ...props }]) => [name, createElement(as, props)]));
  return <Trans i18nKey={k} values={values} context={context} count={typeof values?.count === "number" ? values.count : undefined} components={components} />;
}
