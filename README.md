# [devlog.hhj](https://hyungjinhan.github.io/) Tech Blog

안녕하세요! 개발과 학습 내용을 기록하고 공유하는 개인 블로그입니다. 이 블로그는 [Next.js](https://nextjs.org/)로 만듭니다. (이전 [Jekyll](https://jekyllrb.com/) · [Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy/) 코드는 당분간 남겨 둡니다.)

## 📚 블로그 주요 내용

이 블로그는 주로 다음과 같은 기술 및 학습 내용을 다룹니다.

- **알고리즘**: 다양한 알고리즘 문제 풀이 및 개념 설명
- **프로그래밍 언어**: C, JavaScript 등 특정 언어의 문법, 특징 및 활용
- **컴퓨터 과학**: 자료구조, 네트워크, 객체 지향 프로그래밍, 웹 개발 등 컴퓨터 과학의 핵심 개념
- **디자인 패턴**: 소프트웨어 설계 시 자주 사용되는 디자인 패턴에 대한 이해와 적용
- **DevOps**: AWS, Docker 등 개발 및 운영 환경 구축 관련 기술
- **Notion 연동 포스트**: Notion에서 정리한 학습 노트 및 기타 기술 관련 글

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
| `pages-deploy-notion.yml` | 노션에서 실행 | 글 가져오기 → `main` 커밋 → 배포 |
| `sync-develop.yml` | 배포가 끝난 뒤 | `develop`을 `main`에 맞추기 |
| `release.yml` | `main`의 `package.json` 버전이 오를 때 | 태그와 릴리스 노트 |

검사와 빌드 과정은 `build.yml` 한 곳에 있습니다.

## ✍️ 포스팅 가이드

이 블로그에 글을 게시하는 방법은 크게 두 가지가 있습니다.

### 1. Notion을 통한 포스팅

> 이 자동화 프로세스를 위해 레포지토리 Secrets에 `NOTION_TOKEN`과 `DATABASE_ID`가 설정하여 사용했습니다.
>
> [LOURCODE - Jekyll 기반 Github Pages와 Notion Page 연동](https://blog.lourcode.kr/posts/Jekyll-%EA%B8%B0%EB%B0%98-Github-Pages%EC%99%80-Notion-Page-%EC%97%B0%EB%8F%99/) 블로그를 참고하여 스크립트를 작성했습니다.

해당 포스팅(`_posts/notion-post`)은 Notion 데이터베이스를 통해 관리되며, 자동화된 워크플로우를 통해 블로그에 게시됩니다.

1.  **Notion에 글 작성**: 지정된 Notion 데이터베이스에 새로운 글을 작성하고 `published` 속성을 체크합니다.
2.  **배포 스크립트 실행**: GitHub Actions 워크플로우 (`.github/workflows/pages-deploy-notion.yml`)가 노션 페이지의 트리거 코드 실행을 통해 `_scripts/notion-import.js` 스크립트를 실행합니다.
3.  **포스트 생성 및 커밋**: 스크립트는 Notion API를 통해 글을 가져와 마크다운 파일로 변환하고, 관련 이미지를 다운로드한 후, 레포지토리에 자동으로 커밋합니다.
4.  **자동 배포**: 새로운 커밋이 `main` 브랜치에 푸시되면, 또 다른 GitHub Actions 워크플로우가 사이트를 빌드하여 GitHub Pages에 배포합니다.

#### Notion Import Script (`_scripts/notion-import.js`)

이 스크립트는 Notion 데이터베이스의 페이지를 Jekyll 포스트로 변환하는 역할을 합니다. 스크립트를 실행하기 위해서는 시스템 환경 변수로 `NOTION_TOKEN`과 `DATABASE_ID`가 설정되어 있어야 합니다.

- 주요 기능
  1.  **데이터 필터링**: Notion 데이터베이스에서 `published` 속성이 체크된 페이지만 가져옵니다.
  2.  **Front Matter 생성**: Notion 페이지의 속성을 기반으로 Jekyll Front Matter를 생성합니다. (`assets/template.md` 형식 참조)
  3.  **콘텐츠 변환**: 페이지 본문을 Markdown으로 변환하고, 내부 이미지를 다운로드하여 경로를 수정합니다.
  4.  **파일 관리**: 변환된 내용을 기반으로 마크다운 파일을 생성하고, Notion에서 삭제되거나 `published`가 해제된 포스트는 자동으로 삭제하여 동기화를 유지합니다.

- 콘텐츠 변환 규칙
  스크립트는 Notion에서 가져온 콘텐츠를 다음과 같이 자동으로 변환하여 가독성과 호환성을 높입니다.
  - **제목 수준 조정**: 본문 내 최상위 제목(H1)은 포스트 제목과의 중복을 피하기 위해 한 단계 낮은 제목(H2)으로 자동 조정됩니다.
  - **이미지 스타일링**: Notion 이미지 캡션을 사용하여 CSS 클래스를 적용할 수 있습니다.
    - 캡션이 `.`으로 시작하면, 첫 단어는 `class`로, 나머지는 `alt` 속성으로 변환됩니다.
    - **예시**: 캡션에 `.center.shadow 이미지 설명`이라고 입력하면 `<img src="..." alt="이미지 설명" class="center shadow">`와 같이 변환됩니다.
  - **테이블 정렬**: 테이블 헤더 셀에 `{.left}`, `{.center}`, `{.right}`를 입력하여 각 열의 텍스트 정렬을 지정할 수 있습니다.
    - `{.left}`: 왼쪽 정렬 (`:---`)
    - `{.center}`: 중앙 정렬 (`:---:`)
    - `{.right}`: 오른쪽 정렬 (`---:`)
  - **특수 문자 변환**: 스마트 인용 부호(`“...”`, `‘...’`)가 표준 인용 부호(`"..."`, `'...'`)로 자동 변환됩니다.
  - **기타 수정**: 잘못 중첩된 마크다운(`<u>**...**</u>`)을 바로잡고, 변환 과정에서 발생하는 불필요한 `undefined` 문자열을 제거합니다.

- Notion 속성 파싱 규칙

  스크립트는 Notion 데이터베이스의 각 속성을 다음과 같이 파싱하여 Front Matter를 생성합니다.

  | Notion 속성     | 타입         | Jekyll Front Matter       | 설명                                                                                                          |
  | :-------------- | :----------- | :------------------------ | :------------------------------------------------------------------------------------------------------------ |
  | `published`     | Checkbox     | (필터링용)                | 이 속성이 체크된 페이지만 포스트로 생성됩니다.                                                                |
  | `date`          | Date         | `date`                    | 포스트 날짜(`YYYY-MM-DD HH:mm:ss` 형식). 비어있을 경우 페이지 생성 시간을 사용합니다.                         |
  | `title`         | Title        | `title`                   | 포스트의 제목이 됩니다.                                                                                       |
  | `description`   | Text         | `description`             | 포스트의 설명(Description)이 됩니다.                                                                          |
  | `tags`          | Multi-select | `tags`                    | 포스트에 사용될 태그 목록입니다.                                                                              |
  | `categories`    | Multi-select | `categories`              | 포스트의 카테고리 목록입니다.                                                                                 |
  | `pin`           | Checkbox     | `pin`                     | `true`로 설정 시 메인 페이지에 포스트를 고정합니다.                                                           |
  | `math`          | Checkbox     | `math`                    | `true`로 설정 시 포스트에서 수식 렌더링(KaTeX)을 활성화합니다.                                                |
  | `mermaid`       | Checkbox     | `mermaid`                 | `true`로 설정 시 Mermaid 다이어그램 렌더링을 활성화합니다.                                                    |
  | `image`         | Files        | `image.path`, `image.alt` | 첫 번째 이미지를 포스트의 대표 이미지로 사용합니다. 이미지는 `assets/img/notion-post/` 경로에 다운로드됩니다. |
  | `done` (Custom) | Checkbox     | `done`                    | 포스트 [작성 중...] 표시를 통한 메인 게시글 숨김 처리를 위한 커스텀 태그                                      |

- 실행 방법

  다음 명령어를 통해 스크립트를 수동으로 실행할 수 있습니다.

  ```bash
  node _scripts/notion-import.js
  ```

### 2. 코드 직접 수정을 통한 포스팅

Notion 연동 없이 직접 마크다운 파일을 생성하여 포스팅할 수도 있습니다.

1.  **마크다운 파일 생성**: `_posts` 디렉토리 내에 `YYYY-MM-DD-제목.md` 형식으로 새로운 마크다운 파일을 생성합니다.
    - 예시: `_posts/notion-post/2025-11-13-새로운-글-제목.md`
2.  **Front Matter 작성**: 파일 상단에 Jekyll의 Front Matter를 추가하여 제목, 날짜, 카테고리, 태그 등을 정의합니다.
    ```yaml
    ---
    layout: post
    title: "새로운 글 제목"
    date: 2025-11-13 10:00:00 +0900
    categories: [카테고리1, 카테고리2]
    tags: [태그1, 태그2]
    ---
    ```
3.  **내용 작성**: Front Matter 아래에 마크다운 형식으로 글 내용을 작성합니다.
4.  **커밋 및 푸시**: 변경된 파일을 Git에 커밋하고 `main` 브랜치로 푸시합니다. GitHub Actions가 자동으로 블로그를 빌드하고 배포합니다.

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
