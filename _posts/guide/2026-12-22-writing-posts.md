---
title: "글 쓰기"
description: "파일 이름과 머리말, 자주 쓰는 문법"
date: 2026-12-22 12:00:00 +0900
author: Hyung-Jin Han
categories: [사용법, 글쓰기]
tags: [마크다운, 문법]
published: false
image:
  path: /assets/img/posts/writing-posts/cover.gif
  alt: ""
---

파일로 글을 쓰는 방법입니다. 브라우저에서 쓰는 방법은 [글 관리에서 글 쓰기]({{site.url}}/posts/writing-in-admin/)에, 사진은 [사진과 동영상 넣기]({{site.url}}/posts/photos-and-videos/)에 있습니다.

## 한눈에 보기

글 하나는 파일 하나입니다. 아래 파일을 올리면 이런 글이 됩니다. 같은 번호끼리 짝입니다.

```markdown
---
title: "첫 글"
categories: [일기, 개발]
description: "블로그를 시작하며"
date: 2026-01-01 10:00:00 +0900
image:
  path: /assets/img/share.png
tags: [시작, 블로그]
---

오늘 **블로그**를 만들었습니다.

## 앞으로 쓸 글

- 공부한 것
- 만든 것
```
{: .post-example file="2026-01-01-first-post.md" }

`---` 사이는 글의 정보인 **머리말**이고, 그 아래가 **본문**입니다. 제목과 설명은 글 목록과 검색 결과에도 나옵니다. 카테고리는 글 탐색기의 폴더가 되고, 소제목은 목차가 됩니다.

## 파일 만들어 올리기

1. [_posts에 새 파일 만들기]({{site.repo}}/new/main/_posts){: target="_blank" }를 엽니다.
2. 이름 칸에 `2026-01-01-first-post.md`처럼 **날짜-주소.md**를 적습니다. 주소는 영어로 짧게 짓습니다.
3. 위의 파일을 복사해 붙여 넣고 내 글로 바꿉니다.
4. **Commit changes**를 누릅니다. 몇 분 뒤 블로그에 나옵니다.

> 꼭 GitHub 사이트에서 하지 않아도 됩니다. VS Code 같은 IDE나 텍스트 에디터에서 파일을 만들고 고친 다음, 커밋하고 푸시해도 똑같이 올라갑니다.
{: .prompt-info }

`title`, `description`, `categories`, `tags`는 꼭 있어야 합니다. 대표 이미지가 없으면 `image`와 `path` 두 줄을 지웁니다. 파일은 `_posts` 안에서 폴더로 나눠도 됩니다.

## 안내 상자

`>` 뒤에 글을 쓰고, 바로 아래 줄에 종류를 적습니다. `tip`, `info`, `warning`, `danger`가 있습니다.

```markdown
> 도움이 되는 말
{: .prompt-tip }
```

> 도움이 되는 말
{: .prompt-tip }

> 알아 둘 것
{: .prompt-info }

> 조심할 것
{: .prompt-warning }

> 하면 안 되는 것
{: .prompt-danger }

## 링크

{% raw %}
```markdown
[내 블로그의 다른 글]({{site.url}}/posts/getting-started/)
[새 창으로 열리는 링크](https://github.com){: target="_blank" }
```
{% endraw %}

[내 블로그의 다른 글]({{site.url}}/posts/getting-started/)은 보던 창에서 열립니다. 주소 뒤에 `{: target="_blank" }`를 붙이면 [새 창으로 열리는 링크](https://github.com){: target="_blank" }가 되고 옆에 아이콘이 나옵니다.

## 다른 언어로 옮기기

글 옆에 번역 파일을 두면, 방문자가 언어를 바꿨을 때 그 글도 바뀝니다. 이름은 `2026-12-22-writing-posts.en.md`처럼 끝에 언어(`en`, `ja`)를 붙입니다. 번역이 없는 글은 원본 그대로 보입니다.

```yaml
---
title: "Writing posts"
description: "File names, front matter and common syntax"
---
```

카테고리, 태그, 날짜는 원본을 따릅니다. 대표 이미지도 적지 않으면 원본의 것을 씁니다. 영어 글의 주소는 `/en/posts/writing-posts/`입니다. 글 관리에서 원본을 지우거나 주소를 바꾸면 번역도 함께 바뀝니다. 번역을 쓰고 고치는 것은 파일로 합니다.

카테고리와 태그 이름은 [blog.config.json]({{site.repo}}/blob/main/blog.config.json){: target="_blank" }의 `names`에 한 번만 적으면 모든 글에서 바뀝니다.

## 고정하거나 감추기

머리말에 한 줄을 더합니다.

| 적는 것 | 하는 일 |
| :-- | :-- |
| `pin: true` | 홈 맨 위에 고정 |
| `done: false` | 글은 열리지만 홈 목록에서 빠짐 |
| `published: false` | 블로그에 만들지 않음 |

글쓴이는 정보 화면의 이름으로 나옵니다. 글 하나만 다르게 하려면 `author: 이름`을 적습니다.

`published: false`로 감춘 글도 저장소가 공개라면 GitHub에서는 보입니다.
