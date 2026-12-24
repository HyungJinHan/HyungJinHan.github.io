import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { ShareCardPicture } from "@/components/share-card";
import { site } from "@/config/site";
import { SHARE_SIZE } from "@/lib/share-card";

export const dynamic = "force-static";

const MONO = "node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin";
const SANS = "node_modules/pretendard/dist/web/static/woff/Pretendard";
const FONTS = [
  { name: "mono", weight: 400, file: `${MONO}-400-normal.woff` },
  { name: "mono", weight: 700, file: `${MONO}-700-normal.woff` },
  { name: "sans", weight: 400, file: `${SANS}-Regular.woff` },
  { name: "sans", weight: 700, file: `${SANS}-Bold.woff` },
] as const;

const EMOJI = /\p{Extended_Pictographic}[\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}\p{Extended_Pictographic}]*/gu;
const withoutEmoji = (text: string) => text.replace(EMOJI, "").trim();

/** 주소를 메신저에 보낼 때 나오는 그림. 블로그 설정과 정보로 만들어 그 값을 고치면 함께 바뀐다 */
export async function GET() {
  const [avatar, ...fonts] = await Promise.all([
    // 이 도구는 WebP 를 읽지 못한다
    site.avatar && sharp(`.${site.avatar}`).resize(580, 580, { fit: "cover" }).png().toBuffer(),
    ...FONTS.map(async ({ file, ...font }) => ({ ...font, data: await readFile(file) })),
  ]);
  const draw = (clean = (text: string) => text) => {
    const { title, author, job, tagline, url } = site;
    const card = { title: clean(title), name: clean(author), job: clean(job), tagline: clean(tagline), host: new URL(url).host };
    const picture = <ShareCardPicture {...card} avatar={avatar && `data:image/png;base64,${avatar.toString("base64")}`} fonts={{ sans: "sans", mono: "mono, sans" }} />;
    return new ImageResponse(picture, { ...SHARE_SIZE, fonts }).arrayBuffer();
  };
  // 이모지 그림은 바깥에서 받아 온다. 받지 못했다고 블로그를 만들지 못하면 안 된다
  const image = await draw().catch(() => draw(withoutEmoji));
  return new Response(image, { headers: { "Content-Type": "image/png" } });
}
