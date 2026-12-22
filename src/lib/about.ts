import "server-only";

import { readFileSync } from "node:fs";
import { renderMarkdown } from "./markdown";

/** 소개 글의 원본은 지금 블로그와 같은 _tabs/about.md 다 */
const SOURCE = "_tabs/about.md";
const HEADING = /^(#{2,3}) .*?\*\*(.+?)\*\*.*$/;

type Section = { level: number; name: string; heading: string; body: string };

/** 정보 화면에 나눠 놓을 소개 글: «Tech …» 앞은 소개 탭, 뒤는 기술 탭, Contact 는 옆 칸 */
export function getAbout() {
  const sections = readSections();
  const contact = sections.find(({ name }) => name === "Contact");
  const rest = sections.filter((section) => section !== contact);
  const tech = rest.findIndex(({ level, name }) => level === 2 && name.startsWith("Tech"));
  const split = tech < 0 ? rest.length : tech;
  return {
    intro: renderSections(rest.slice(0, split)),
    /** 큰 제목(Introduce)에 딸린 그림 */
    cover: renderMarkdown(bodyOfHeadings(rest.slice(0, split))),
    tech: renderSections(rest.slice(split)),
    contact: contact && renderMarkdown(contact.body),
  };
}

function readSections(): Section[] {
  const text = readFileSync(SOURCE, "utf8")
    .replace(/^---[\s\S]*?\n---\n/, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  return text.split(/^(?=#{2,3} )/m).flatMap((part) => {
    const [heading, ...lines] = part.split("\n");
    const match = HEADING.exec(heading);
    if (!match) return [];
    return { level: match[1].length, name: match[2], heading, body: lines.join("\n").replace(/^---$/m, "").trim() };
  });
}

/** 탭 이름이 큰 제목을 대신하므로 작은 제목을 한 단계 올린다 */
const renderSections = (sections: Section[]) =>
  renderMarkdown(
    sections
      .filter(({ level }) => level === 3)
      .map(({ heading, body }) => `${heading.slice(1)}\n\n${body}`)
      .join("\n\n"),
  );

const bodyOfHeadings = (sections: Section[]) =>
  sections.filter(({ level }) => level === 2).map(({ body }) => body).join("\n\n");
