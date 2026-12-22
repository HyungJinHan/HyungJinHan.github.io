# [devlog.hhj](https://hyungjinhan.github.io/) Tech Blog

안녕하세요! 개발과 학습 내용을 기록하고 공유하는 개인 블로그입니다. 이 블로그는 [Next.js](https://nextjs.org/)로 만듭니다. (이전 [Jekyll](https://jekyllrb.com/) · [Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy/) 코드는 당분간 남겨 둡니다.)

## 📚 블로그 주요 내용

이 블로그는 주로 다음과 같은 기술 및 학습 내용을 다룹니다.

- **알고리즘**: 다양한 알고리즘 문제 풀이 및 개념 설명
- **프로그래밍 언어**: C, JavaScript 등 특정 언어의 문법, 특징 및 활용
- **컴퓨터 과학**: 자료구조, 네트워크, 객체 지향 프로그래밍, 웹 개발 등 컴퓨터 과학의 핵심 개념
- **디자인 패턴**: 소프트웨어 설계 시 자주 사용되는 디자인 패턴에 대한 이해와 적용
- **DevOps**: AWS, Docker 등 개발 및 운영 환경 구축 관련 기술

## 🚀 로컬에서 실행하기

Node.js 22 이상이 필요합니다.

```bash
npm ci
npm run dev
```

http://localhost:3000 에서 봅니다. 배포될 모습 그대로 보려면 `npm run build` 뒤에 `npx serve out`을 실행합니다. 검사는 `npm run lint`, `npm test`, `npm run typecheck`, 전체 빌드는 `npm run build`(결과는 `out/`), 만들어진 사이트의 링크 검사는 `npm run check:links`입니다.

## 🔁 브랜치와 배포

`feature/*` · `fix/*` → `develop` → `main` 순서로 올립니다. 글만 `main`에 바로 커밋합니다.

| 워크플로 | 언제 | 하는 일 |
| :-- | :-- | :-- |
| `ci.yml` | PR, `develop` 푸시 | 검사와 빌드 |
| `pages-deploy.yml` | `main` 푸시 | 검사와 빌드 → 배포 |
| `sync-develop.yml` | 배포가 끝난 뒤 | `develop`을 `main`에 맞추기 |
| `release.yml` | `main`의 `package.json` 버전이 오를 때 | 태그와 릴리스 노트 |

검사와 빌드 과정은 `build.yml` 한 곳에 있습니다.

## ✍️ 포스팅 가이드

블로그 안에서 글을 쓰는 화면을 만들고 있습니다. 그전까지는 마크다운 파일로 올립니다.

1.  **파일 만들기**: `_posts` 아래에 `YYYY-MM-DD-제목.md` 이름으로 만듭니다. 이미지는 `assets/img` 아래에 둡니다.
2.  **머리말 쓰기**: 파일 맨 위에 적습니다.
    ```yaml
    ---
    title: "새로운 글 제목"
    description: "목록과 검색 결과에 보이는 설명"
    date: 2026-01-01 10:00:00 +0900
    categories: [카테고리1, 카테고리2]
    tags: [태그1, 태그2]
    image:
      path: /assets/img/대표-이미지.png
    ---
    ```
    `image`는 없어도 됩니다. 필요하면 `math: true`(수식), `mermaid: true`(그래프)를 더합니다. `done: false`면 글은 열리지만 홈 목록에서 빠지고, `published: false`면 만들지 않습니다.
3.  **올리기**: `main`에 커밋하고 푸시하면 검사와 빌드를 거쳐 배포됩니다.

## 🛠️ 기타 명령어

SASS 마이그레이션 등 테마 유지보수를 위한 명령어입니다.

```bash
# SASS 마이그레이션 툴 설치
npm install -g sass-migrator

# SASS 마이그레이션 실행
sass-migrator module --migrate-deps _sass/main.scss
```

## 📄 라이선스

이 프로젝트는 [MIT][mit] 라이선스를 따릅니다.

[mit]: https://github.com/HyungJinHan/HyungJinHan.github.io/blob/main/LICENSE
