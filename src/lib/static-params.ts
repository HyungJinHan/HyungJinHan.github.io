/** scripts/fix-paths.mjs 가 빌드 뒤에 이 이름의 화면을 지운다 */
export const PLACEHOLDER = "__empty__";

/** Next.js 정적 내보내기는 만들 주소가 하나도 없으면 멈춘다. 글이 없거나 한 쪽뿐인 블로그를 위해 임시 주소를 하나 준다 */
export const staticParams = <Key extends string>(key: Key, values: readonly string[]) =>
  (values.length ? values : [PLACEHOLDER]).map((value) => ({ [key]: value }) as Record<Key, string>);
