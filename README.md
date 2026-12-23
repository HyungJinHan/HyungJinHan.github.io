# [devlog.hhj](https://hyungjinhan.com/)

프론트엔드 개발자 한형진의 개발 블로그입니다. 알고리즘, 컴퓨터 과학, 디자인 패턴, JavaScript, DevOps를 공부하고 정리합니다.

VS Code를 닮은 화면으로 직접 만들었고, 글은 블로그 안의 글 관리 화면에서 쓰고 발행합니다.

- **만든 것**: [Next.js](https://nextjs.org/) 정적 내보내기, React, TypeScript, Tailwind CSS
- **배포**: GitHub Pages ([릴리스 노트](https://github.com/HyungJinHan/HyungJinHan.github.io/releases))
- **글 관리 로그인**: GitHub 앱 + Cloudflare Workers
- **댓글**: [giscus](https://giscus.app/ko) (GitHub Discussions)

## 로컬에서 실행하기

Node.js 22 이상이 필요합니다.

```bash
npm ci
npm run dev
```

http://localhost:4870 에서 봅니다. 글 관리(`/admin/`)는 로그인하지 않고 써 볼 수 있습니다. 내 컴퓨터의 글이 보이고, 발행해도 파일과 GitHub는 바뀌지 않습니다.

| 명령 | 하는 일 |
| :-- | :-- |
| `npm run build` | 배포할 사이트를 `out/`에 만들기 (`npx serve out`으로 확인) |
| `npm run lint` · `npm test` · `npm run typecheck` | 코드 검사, 테스트, 타입 검사 |
| `npm run check:links` | 만든 사이트에서 깨진 주소 찾기 |
| `node --test login-worker/worker.test.mjs` | 로그인 서버 테스트 |

## 폴더

| 위치 | 내용 |
| :-- | :-- |
| `_posts/` | 글 (마크다운) |
| `assets/img/` | 글과 화면에 쓰는 사진 |
| `src/app/` | 주소마다의 화면, 색과 글자 모양, 사이트맵 · RSS |
| `src/components/` | 화면 조각 (`editor` 편집기 틀, `post` 글, `section` 목록과 정보, `admin` 글 관리, `ui` 공통) |
| `src/lib/` | 글 읽기, 마크다운 변환, 검색, 검색 엔진 정보, 글 관리의 동작 |
| `src/config/` | 사이트 주소와 메뉴 (`site.ts`), 글쓴이 정보 (`profile.json`), 정보 화면의 글 (`about.md`) |
| `login-worker/` | 글 관리 로그인을 맡는 Cloudflare Worker |
| `scripts/` | 빌드 앞뒤에 하는 일 (사진 사본, 링크 검사, 릴리스 노트) |

`public/`과 `out/`은 빌드할 때 만들어지므로 직접 고치지 않습니다.

## 글 쓰기

https://hyungjinhan.com/admin/ 에서 GitHub로 로그인합니다. 저장소 주인만 들어갈 수 있습니다. 글 관리를 쓰지 않으려면 `src/config/admin.ts`의 `loginServer`와 `clientId`를 비워 둡니다.

1. 새 글을 만들거나 목록에서 글을 엽니다. 쓰는 동안 브라우저에 자동으로 저장됩니다.
2. 사진은 끌어다 놓거나 붙여 넣습니다. `/`를 누르면 문법을 고를 수 있습니다.
3. **발행 준비**에서 바뀐 내용을 확인하고 발행합니다. `main`에 커밋되고 잠시 뒤 블로그에 나옵니다.

이름, 링크, 소개 글, 기술 같은 정보 화면의 내용도 같은 곳에서 고칩니다.

### 파일로 쓸 때

`_posts/` 아래에 `YYYY-MM-DD-제목.md`로 만들고 `main`에 커밋합니다. [`assets/template.md`](assets/template.md)를 베껴 쓰면 됩니다.

```yaml
---
title: "글 제목"
description: "목록과 검색 결과에 보이는 설명"
date: 2026-01-01 10:00:00 +0900
categories: [카테고리1, 카테고리2]
tags: [태그1, 태그2]
image:
  path: /assets/img/대표-이미지.png
---
```

| 항목 | 뜻 |
| :-- | :-- |
| `image` | 대표 이미지. 없어도 됩니다 |
| `math: true` · `mermaid: true` | 수식 · 그래프를 씁니다 |
| `pin: true` | 홈 맨 위에 고정합니다 |
| `done: false` | 글은 열리지만 홈 목록에서 빠집니다 |
| `published: false` | 블로그에 만들지 않습니다. 저장소가 공개라 GitHub에서는 보입니다 |

## 브랜치와 배포

코드는 작업 브랜치(`feature/*` · `fix/*` · `chore/*` · `docs/*`) → `develop` → `main` 순서로 올립니다. 글만 `main`에 바로 커밋합니다.

| 워크플로 | 언제 | 하는 일 |
| :-- | :-- | :-- |
| `ci.yml` | PR, `develop` 푸시 | 검사와 빌드 |
| `pages-deploy.yml` | `main` 푸시 | 검사와 빌드 → 배포 |
| `sync-develop.yml` | 배포가 끝난 뒤 | `develop`을 `main`에 맞추기 |
| `release.yml` | `main`의 `package.json` 버전이 오를 때 | 태그와 릴리스 노트 |

검사와 빌드 과정은 `build.yml` 한 곳에 있습니다. 새 버전은 `src/lib/releases.ts` 맨 앞에 노트를 쓰고 `package.json`의 버전을 함께 올립니다.

`login-worker/worker.js`는 자동으로 배포되지 않습니다. 고치면 Cloudflare에도 직접 올립니다. 비밀 값은 Cloudflare의 Secret에만 두고 저장소에는 적지 않습니다.

## 라이선스

| 대상 | 라이선스 |
| --- | --- |
| 코드 | [MIT](LICENSE) |
| 글(`_posts/`) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| 프로필 사진과 로고 | 저작권은 한형진에게 있으며, 허락 없이 쓸 수 없습니다 |

글에 인용한 그림과 자료의 권리는 원래 저작자에게 있습니다. 코드 가운데 다른 프로젝트에서 가져온 부분은 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)에 적었습니다. 2026년 12월까지는 [Jekyll](https://jekyllrb.com/)과 [Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy/) 테마로 만들었습니다.
