const POST = /(?<!\/img)\/posts\/([^/\s)"'#?\]<>]+)/g;

/** 글 안에서 링크한 다른 글의 주소 */
export function findPostLinks(source: string) {
  const slugs = [...source.matchAll(POST)].map(([, slug]) => {
    try {
      return decodeURIComponent(slug);
    } catch {
      return slug;
    }
  });
  return [...new Set(slugs)];
}
