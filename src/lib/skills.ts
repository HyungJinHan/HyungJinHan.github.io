import names from "@/config/skills.json";

/** skillicons.dev 에 있는 아이콘. 이름순 */
export const SKILLS = Object.entries(names).map(([id, name]) => ({ id, name }));

const NAMES: Record<string, string> = names;
export const skillName = (id: string) => NAMES[id] ?? id;

const PER_LINE = 8;
/** 여러 개를 한 장의 그림으로 받는다 */
export const skillsImage = (ids: string[]) => `https://skillicons.dev/icons?i=${ids.join(",")}&perline=${PER_LINE}`;

const SKILLS_TARGET = /^\(https:\/\/skillicons\.dev\/icons\?(?:[^)\s]*&)?i=([^&)\s]+)/;

/** 본문에 적은 그림이 기술 아이콘이면 그 이름들. 아니면 null */
export function readSkills(target: string) {
  const names = SKILLS_TARGET.exec(target)?.[1];
  return names ? [...new Set(names.split(/,|%2C/i))].filter(Boolean) : null;
}

/** 본문에 적을 글. 이미 있던 것을 고치면 고른 아이콘 말고는 그대로 둔다 */
export const writeSkills = (ids: string[], { target, attrs, caption } = { target: `(${skillsImage(ids)})`, attrs: "", caption: "" }) =>
  `![${ids.map(skillName).join(", ")}]${target.replace(/([?&]i=)[^&)\s]*/, `$1${ids.join(",")}`)}${attrs}${caption}`;

const simplify = (text: string) => text.toLowerCase().replace(/[ .-]/g, "");

/** 띄어쓰기와 점은 보지 않는다. nextjs 로도 Next.js 를 찾는다 */
export function findSkills(query: string) {
  const text = simplify(query);
  return SKILLS.filter(({ id, name }) => simplify(name).includes(text) || id.includes(text));
}
