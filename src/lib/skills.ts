import names from "@/config/skills.json";

/** skillicons.dev 에 있는 아이콘. 이름순 */
export const SKILLS = Object.entries(names).map(([id, name]) => ({ id, name }));

const NAMES: Record<string, string> = names;
export const skillName = (id: string) => NAMES[id] ?? id;

const PER_LINE = 8;
/** 여러 개를 한 장의 그림으로 받는다 */
export const skillsImage = (ids: string[]) => `https://skillicons.dev/icons?i=${ids.join(",")}&perline=${PER_LINE}`;

const simplify = (text: string) => text.toLowerCase().replace(/[ .-]/g, "");

/** 띄어쓰기와 점은 보지 않는다. nextjs 로도 Next.js 를 찾는다 */
export function findSkills(query: string) {
  const text = simplify(query);
  return SKILLS.filter(({ id, name }) => simplify(name).includes(text) || id.includes(text));
}
