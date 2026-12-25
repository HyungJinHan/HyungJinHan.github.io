# [devlog.hhj](https://hyungjinhan.com/)

웹 개발자 한형진의 개발 블로그입니다. 알고리즘, 컴퓨터 과학, 디자인 패턴, JavaScript, DevOps를 공부하고 정리합니다.

직접 만든 [looks-like-code](https://github.com/HyungJinHan/looks-like-code) 템플릿을 씁니다. 코드 편집기를 닮은 화면이고, 글은 블로그 안의 글 관리에서 쓰고 올립니다.

## 로컬에서 실행하기

Node.js 22 이상이 필요합니다.

```bash
npm ci
npm run dev
```

http://localhost:4871 에서 봅니다. 글 관리(`/admin/`)는 로그인하지 않고 써 볼 수 있습니다. 내 컴퓨터의 글이 보이고, 업로드해도 파일과 GitHub는 바뀌지 않습니다.

## 내 것과 템플릿의 것

| 위치 | 내용 |
| :-- | :-- |
| `_posts/` | 글 (마크다운) |
| `assets/img/` | 글과 화면에 쓰는 사진 |
| `blog.config.json` | 블로그 제목, 글쓴이, 댓글, 광고, 글 관리 연결 |
| `about.md` | 정보 화면의 글 |
| `src/static/` | 검색 엔진 확인 파일 |

나머지는 템플릿의 코드입니다. 화면이나 기능은 템플릿에서 고치고, 새 버전을 글 관리의 **업데이트**로 가져옵니다. 쓰고 있는 템플릿 버전은 `package.json`의 `version`입니다.

템플릿과 다르게 둔 코드는 하나입니다. 배포가 끝나면 `develop`을 `main`에 맞추도록 `sync-develop.yml`에서 템플릿 저장소 확인을 지웠습니다.

2.5.2까지는 블로그만의 버전을 썼습니다. 그때의 기록은 [릴리스](https://github.com/HyungJinHan/HyungJinHan.github.io/releases)에 있습니다.

## 글 쓰기

https://hyungjinhan.com/admin/ 에서 GitHub로 로그인합니다. 저장소 주인만 들어갈 수 있습니다. 파일로 쓸 때는 [`assets/template.md`](assets/template.md)를 베껴 `_posts/` 아래에 `YYYY-MM-DD-주소.md`로 만들고 `main`에 커밋합니다.

사용법은 [템플릿 사이트](https://template.hyungjinhan.com)에 있습니다.

## 라이선스

| 대상 | 라이선스 |
| --- | --- |
| 코드 | [MIT](LICENSE) |
| 글(`_posts/`) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| 프로필 사진과 로고 | 저작권은 한형진에게 있으며, 허락 없이 쓸 수 없습니다 |

글에 인용한 그림과 자료의 권리는 원래 저작자에게 있습니다. 코드 가운데 다른 프로젝트에서 가져온 부분은 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)에 적었습니다. 2026년 12월까지는 [Jekyll](https://jekyllrb.com/)과 [Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy/) 테마로 만들었습니다.
