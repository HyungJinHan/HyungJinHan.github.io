import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Bone } from "./bone";

const OUTLINE = [
  [0, 110],
  [0, 124],
  [0, 104],
  [1, 150],
  [1, 140],
  [1, 130],
  [2, 88],
  [2, 96],
  [0, 118],
  [1, 100],
  [0, 72],
];

const CODE = [
  [0, "keyword 48", "class 84"],
  [1, "keyword 52", "text 44", "keyword 58"],
  [1, "keyword 52", "text 72", "class 46"],
  [0, "text 10"],
  [0],
  [0, "keyword 66", "function 120", "text 92"],
  [1, "keyword 34", "text 64", "number 18"],
  [2, "function 88", "text 52", "string 90"],
  [1, "text 10"],
  [0, "text 10"],
] as const;

export const PostSkeleton = () => (
  <>
    <Bone className="h-[30px] max-lg:w-[78%] lg:w-[54%]" />
    <div className="mt-5 mb-3.5 flex items-center gap-2 text-text-dim">
      <Icon name="folder" size={20} />
      <Bone className="h-4 w-[210px]" />
    </div>
    <Bone className="h-[15px] max-lg:w-[88%] lg:w-[46%]" />
    <Bone className="mt-4 mb-[18px] h-3 w-[220px]" />
    <Bone className="h-[200px] rounded-md lg:h-[340px]" />
    <Heading />
    <Paragraph widths={[96, 88, 62]} />
    <CodeSkeleton />
    <Heading />
    <Paragraph widths={[92, 70]} />
  </>
);

const Heading = () => (
  <div className="mt-7 mb-4 flex items-center gap-2.5">
    <span aria-hidden="true" className="font-mono text-2xl leading-none text-hash opacity-60">
      ##
    </span>
    <Bone className="h-[22px] w-[150px] lg:w-[210px]" />
  </div>
);

const Paragraph = ({ widths }: { widths: number[] }) =>
  widths.map((width) => <Bone key={width} className="mb-[13px] h-3.5" width={width} />);

const CodeSkeleton = () => (
  <div aria-hidden="true" className="mt-[22px] overflow-hidden rounded-md border bg-shell">
    <div className="flex h-[38px] items-center gap-2 border-b px-3.5 text-text-dim lg:px-5">
      <Icon name="code" size={15} />
      <Bone className="h-3 w-[84px]" />
    </div>
    <div className="px-2 py-3 lg:px-3.5">
      {CODE.map(([indent, ...tokens], line) => (
        <div key={line} className="flex h-[22px] items-center gap-2.5">
          <span className="w-5 shrink-0 text-right font-mono text-xs text-line-number opacity-50">{line + 1}</span>
          <span style={{ width: 4 + indent * 18 }} className="shrink-0" />
          {tokens.map((token, index) => {
            const [kind, width] = token.split(" ");
            return (
              <span
                key={index}
                className="h-2.5 animate-token rounded-[3px] opacity-35"
                style={{
                  width: Number(width),
                  background: kind === "text" ? "var(--text-dim)" : `var(--syntax-${kind})`,
                  animationDelay: `${line * 0.09}s`,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  </div>
);

export const OutlineSkeleton = () => {
  const { t } = useTranslation();
  return (
    <>
      <div className="mb-2 text-[13px] font-bold text-heading">{t("바로가기")}</div>
      <div className="border-l border-guide">
        {OUTLINE.map(([depth, width], index) => (
          <div key={index} style={{ paddingLeft: 14 + 14 * depth }} className="flex h-[26px] items-center">
            <div className="skeleton h-2.5" style={{ width }} />
          </div>
        ))}
      </div>
    </>
  );
};
