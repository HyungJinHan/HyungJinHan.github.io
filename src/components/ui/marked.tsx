import { Fragment } from "react";
import { splitFound } from "@/lib/search/find";

/** 글자 가운데 찾은 낱말에 색을 입힌다 */
export const Marked = ({ text, words }: { text: string; words: string | string[] }) =>
  splitFound(text, words).map((part, index) =>
    part.from === undefined ? (
      <Fragment key={index}>{part.text}</Fragment>
    ) : (
      <mark key={index} className="rounded-xs bg-accent/35 text-text-strong">
        {part.text}
      </mark>
    ),
  );
