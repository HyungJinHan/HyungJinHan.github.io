import { z } from "@/lib/zod";

/**
 * blog.config.json 의 모양. VS Code 의 설명과 자동 완성(schema.json)도 여기서 만든다 (npm run config:schema).
 * 업데이트할 때 주인의 설정은 건드리지 않으므로, 항목을 새로 더할 때는 없을 때의 값을 함께 정한다.
 */
const text = (description: string) => z.string().meta({ description });

export const configSchema = z.strictObject({
  $schema: z.string().optional(),
  site: z
    .strictObject({
      title: text("블로그 제목"),
      description: text("블로그 소개. 검색 결과와 메신저에 나옵니다"),
      url: text("다른 주소를 쓸 때만 https:// 부터 적습니다. 비워 두면 GitHub Pages 설정의 주소를 저절로 씁니다"),
      languages: z
        .array(z.enum(["ko", "en", "ja"]))
        .min(1)
        .meta({ description: "화면의 언어. 맨 앞의 것으로 만들고, 둘 이상이면 방문자가 고를 수 있습니다" }),
      postsPerPage: z.int().min(1).meta({ description: "글 목록 한 쪽에 보일 글의 수" }),
    })
    .meta({ description: "블로그" }),
  profile: z
    .strictObject({
      name: text("글쓴이 이름"),
      job: text("직업"),
      tagline: text("한 줄 소개"),
      email: text("비워 두면 이메일 버튼이 나오지 않습니다. 적으면 누구나 볼 수 있습니다"),
      contactTitle: text("정보 화면에서 링크 위에 적는 제목"),
      links: z
        .array(z.strictObject({ name: text("비워 두면 GitHub 처럼 사이트 이름이 저절로 나옵니다"), url: text("https:// 부터 적습니다") }))
        .meta({ description: "적은 순서대로 버튼이 됩니다" }),
    })
    .meta({ description: "글쓴이. 정보 화면의 글은 about.md 에 씁니다" }),
  images: z
    .strictObject({
      profile: text("프로필 사진. 비워 두면 사진 없이 보입니다"),
      icon: text("파비콘으로 쓸 정사각형 그림. 비워 두면 처음 아이콘을 씁니다"),
      share: text("주소를 메신저에 보낼 때 나오는 1200×630 그림. 비워 두면 제목과 정보로 저절로 만듭니다"),
    })
    .meta({ description: "그림. assets/img 폴더에 넣고 /assets/img/… 로 적습니다" }),
  features: z
    .strictObject({
      comments: z
        .strictObject({ repo: z.string(), repoId: z.string(), category: z.string(), categoryId: z.string() })
        .nullable()
        .meta({ description: "댓글. giscus.app 에서 만든 네 값. null 이면 끕니다" }),
      viewCounter: z.boolean().meta({ description: "글마다 조회수를 보입니다" }),
      viewCounterUrl: z.string().optional().meta({ description: "블로그 주소를 바꿨을 때, 조회수를 이어서 셀 예전 주소. https:// 부터 적습니다. 없으면 지금 주소로 셉니다" }),
      adsenseClient: text("구글 애드센스의 ca-pub- 으로 시작하는 번호. 비워 두면 광고가 없습니다"),
      // 1.0.0 에는 없던 항목이라 적지 않은 블로그에서는 꺼진 것으로 본다
      adBlockNotice: z.boolean().optional().meta({ description: "광고를 막아 둔 방문자에게 글을 가리지 않고 한 번 부탁합니다. 닫으면 일주일 동안 나오지 않습니다. adsenseClient 를 적었을 때만 나옵니다" }),
      googleVerification: text("구글 서치 콘솔의 확인 값(content 부분)"),
      // 1.8.0 까지는 없던 항목이라 적지 않아도 된다
      naverVerification: z.string().optional().meta({ description: "네이버 서치어드바이저의 확인 값(content 부분)" }),
    })
    .meta({ description: "선택 사항" }),
  admin: z
    .strictObject({
      loginServer: text("로그인 서버의 주소"),
      clientId: text("GitHub 앱의 Client ID"),
    })
    .meta({ description: "글 관리. 둘 다 공개해도 되는 값입니다. 비밀 값은 여기에 적지 않습니다" }),
  license: z.strictObject({ name: text("라이선스 이름"), url: text("라이선스 주소") }).meta({ description: "글 아래에 적는 글의 라이선스" }),
  names: z
    .record(z.string(), z.strictObject({ ko: z.string().optional(), en: z.string().optional(), ja: z.string().optional() }))
    .meta({ description: "카테고리와 태그를 다른 언어로 볼 때의 이름. 적지 않은 것은 글에 쓴 이름 그대로 보이고, 주소는 바뀌지 않습니다" }),
});

export type BlogConfig = z.infer<typeof configSchema>;

export const CONFIG_FILE = "blog.config.json";
/** 정보 화면의 본문. 글처럼 마크다운으로 자유롭게 쓴다 */
export const ABOUT_FILE = "about.md";
