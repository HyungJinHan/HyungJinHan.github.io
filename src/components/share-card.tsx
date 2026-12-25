import { SHARE_SIZE, toCardLines, type ShareCard } from "@/lib/share-card";

/** 블로그의 기본 색(One Dark). 그림에는 theme.css 를 쓸 수 없어 옮겨 적는다 */
const COLOR = { editor: "#23272e", shell: "#1e2227", line: "#333841", text: "#abb2bf", dim: "#949cab", strong: "#d7dae0", key: "#e06c75", value: "#98c379", accent: "#61afef", number: "#7f8697" };
const DOTS = ["#ff5f57", "#febc2e", "#28c840"];
const LINE_HEIGHT = 66;
const AVATAR = 290;
/** 한자는 굵은 글꼴이 없어 섞이면 굵기가 달라 보인다. 한자가 있는 줄은 모두 가늘게 쓴다 */
const HAN = /\p{Script=Han}/u;
const CUT = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } as const;

type ShareCardProps = ShareCard & { /** 그림의 주소. 비우면 사진 자리 없이 글만 넣는다 */ avatar: string; fonts: { sans: string; mono: string } };

/** 메신저에 주소를 보낼 때 나오는 그림. 빌드할 때도 설정 화면의 미리보기도 이것으로 그린다. 그림을 만드는 도구가 CSS 파일을 읽지 못해 모양을 직접 적는다 */
export function ShareCardPicture({ avatar, fonts, ...card }: ShareCardProps) {
  const { lines, size } = toCardLines(card);
  const bar = { display: "flex", alignItems: "center", flexShrink: 0, boxSizing: "border-box", padding: "0 32px", background: COLOR.shell } as const;
  return (
    <div style={{ ...SHARE_SIZE, display: "flex", flexDirection: "column", background: COLOR.editor, color: COLOR.text, fontFamily: fonts.sans, lineHeight: 1.4 }}>
      <div style={{ ...bar, height: 76, borderBottom: `1px solid ${COLOR.line}` }}>
        {DOTS.map((color) => (
          <div key={color} style={{ width: 18, height: 18, marginRight: 12, borderRadius: 9, background: color }} />
        ))}
        <div style={{ display: "flex", alignItems: "center", height: 75, marginLeft: 24, padding: "0 28px", borderTop: `3px solid ${COLOR.accent}`, boxSizing: "border-box", background: COLOR.editor, fontSize: 24, color: COLOR.strong }}>
          <div style={{ marginRight: 12, fontFamily: fonts.mono, fontSize: 20, fontWeight: 700, color: COLOR.accent }}>M↓</div>
          <div style={{ ...CUT, maxWidth: 640 }}>{`${card.title.trim()}.md`}</div>
        </div>
      </div>
      <div style={{ display: "flex", flexGrow: 1, alignItems: "center", padding: "0 80px 0 48px" }}>
        <div style={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>
          {lines.map(({ key, value }, index) => (
            <div key={index} style={{ display: "flex", alignItems: "center", height: LINE_HEIGHT, fontFamily: fonts.mono }}>
              <div style={{ display: "flex", flexShrink: 0, width: 56, fontSize: 34, color: COLOR.number }}>{index + 1}</div>
              <div style={{ display: "flex", flexShrink: 0, marginRight: key && size * 0.6, fontSize: size, fontWeight: 700, color: COLOR.key }}>
                {key}
                {key !== "#" && key && <div style={{ color: COLOR.text }}>:</div>}
              </div>
              <div style={{ ...CUT, maxWidth: avatar ? 640 : 960, fontSize: size, fontWeight: HAN.test(value) ? 400 : 700, color: key === "#" ? COLOR.key : COLOR.value }}>{value}</div>
            </div>
          ))}
        </div>
        {avatar && <img src={avatar} alt="" width={AVATAR} height={AVATAR} style={{ flexShrink: 0, width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2, objectFit: "cover", background: "#fff" }} />}
      </div>
      <div style={{ ...bar, justifyContent: "space-between", height: 56, borderTop: `1px solid ${COLOR.line}`, fontSize: 24, color: COLOR.dim }}>
        <div>main</div>
        <div>{card.host}</div>
      </div>
    </div>
  );
}
