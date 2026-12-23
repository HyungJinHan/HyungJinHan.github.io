/** 글쓴이가 적은 링크. 이름을 비우면 사이트 이름이 대신 나온다 */
export type SiteLink = { name: string; url: string };

type Site = { name: string; /** skillicons.dev 에 있는 아이콘 */ icon?: string };

const SITES: Record<string, Site> = {
  "github.com": { name: "GitHub", icon: "github" },
  "gitlab.com": { name: "GitLab", icon: "gitlab" },
  "bitbucket.org": { name: "Bitbucket", icon: "bitbucket" },
  "linkedin.com": { name: "LinkedIn", icon: "linkedin" },
  "instagram.com": { name: "Instagram", icon: "instagram" },
  "twitter.com": { name: "Twitter", icon: "twitter" },
  "x.com": { name: "X", icon: "twitter" },
  "discord.gg": { name: "Discord", icon: "discord" },
  "discord.com": { name: "Discord", icon: "discord" },
  "notion.site": { name: "Notion", icon: "notion" },
  "notion.so": { name: "Notion", icon: "notion" },
  "stackoverflow.com": { name: "Stack Overflow", icon: "stackoverflow" },
  "dev.to": { name: "DEV", icon: "devto" },
  "codepen.io": { name: "CodePen", icon: "codepen" },
  "figma.com": { name: "Figma", icon: "figma" },
};

export const isWebAddress = (text: string) => /^https?:\/\//.test(text) && URL.canParse(text);

/** 주소가 가리키는 사이트. 아직 주소가 아니면 없다 */
export function findSite(address: string): Site | undefined {
  const url = address.trim();
  if (!isWebAddress(url)) return undefined;
  const host = new URL(url).hostname.replace(/^www\./, "");
  const known = Object.keys(SITES).find((domain) => host === domain || host.endsWith(`.${domain}`));
  return known ? SITES[known] : { name: host };
}

/** 화면에 낼 링크. 주소가 없거나 덜 적은 것은 뺀다 */
export const readLinks = (links: SiteLink[]) =>
  links.flatMap(({ name, url }) => {
    const site = findSite(url);
    return site ? [{ name: name.trim() || site.name, url: url.trim(), icon: site.icon }] : [];
  });

const NOTION_ID = /-[0-9a-f]{32}$/;

/** 주소의 마지막 부분이 그곳에서 쓰는 이름이다. 노션은 페이지 제목 뒤에 긴 번호가 붙는다 */
export function accountName(address: string) {
  const { hostname, pathname } = new URL(address);
  const last = pathname.split("/").filter(Boolean).at(-1);
  if (!last) return hostname.replace(/^www\./, "");
  return NOTION_ID.test(last) ? last.replace(NOTION_ID, "").replaceAll("-", " ") : last;
}
