const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };

/** 검색에 쓸 글자만 남긴다. 태그가 있던 자리는 앞뒤 낱말이 붙지 않게 띄운다 */
export const toPlainText = (html: string) =>
  html
    .replace(/<!--[\s\S]*?-->|<(script|style)[\s\S]*?<\/\1>/g, " ")
    .replace(/<\/?(strong|em|b|i|code|a|span|ins|mark|sup|sub|del|kbd)\b[^>]*>/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(x?)([\da-f]+);/gi, (_, hex, code) => String.fromCodePoint(parseInt(code, hex ? 16 : 10)))
    .replace(/&(\w+);/g, (entity, name) => ENTITIES[name] ?? entity)
    .replace(/\s+/g, " ")
    .trim()
    .normalize("NFC");
