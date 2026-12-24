---
title: "정보 화면과 사진 바꾸기"
description: "이름과 링크, 소개 글, 공유 그림과 파비콘을 내 것으로"
date: 2026-12-23 11:50:00 +0900
author: Hyung-Jin Han
categories: [사용법, 시작하기]
tags: [프로필, 설정]
published: false
image:
  path: /assets/img/posts/profile-and-images/cover.gif
  alt: ""
---

[글 관리를 연결]({{site.url}}/posts/connecting-admin/)했다면 **정보**와 **블로그 설정** 메뉴에서 화면을 보며 고칩니다. 연결하지 않았다면 아래 파일을 엽니다. 파일은 GitHub에서 연필 버튼을 눌러 고치고 **Commit changes**를 누르면 저장됩니다.

## 이름과 링크

[blog.config.json]({{site.repo}}/blob/main/blog.config.json){: target="_blank" }의 `profile`과 `images`를 고칩니다. 정보 화면, 글쓴이 이름, 검색 결과, 터미널에 함께 쓰입니다.

```json
"profile": {
  "name": "내 이름",
  "job": "프런트엔드 개발자",
  "tagline": "한 줄 소개",
  "email": "me@example.com",
  "contactTitle": "연락처",
  "links": [{ "name": "", "url": "https://github.com/내아이디" }]
},
"images": {
  "profile": "/assets/img/profile.png",
```
{: file="blog.config.json" }

- `links`는 적은 순서대로 버튼이 됩니다. 이름을 비우면 GitHub, LinkedIn처럼 사이트 이름과 아이콘이 알아서 나옵니다.
- 글 관리의 **정보**에서 사진을 고르면 **프로필 사진 맞추기** 창이 열립니다. 사진을 끌어서 옮기고 막대로 크기를 맞춥니다. 움직이는 GIF는 창 없이 그대로 씁니다.
- `images.profile`를 비우면 첫 화면과 정보 화면, 공유 그림에서 사진 자리가 없어지고, 프로필 메뉴에는 사람 아이콘이 나옵니다. 글 관리에서는 **사진 빼기**를 누릅니다.
- `email`을 비우면 이메일 버튼이 나오지 않습니다. 적으면 누구나 볼 수 있습니다.

## 소개 글

[about.md]({{site.repo}}/blob/main/about.md){: target="_blank" }에 마크다운으로 씁니다. 글에서 쓰는 문법을 모두 쓸 수 있고, 두 가지가 더 있습니다.

**글 기록**은 언제 글을 썼는지 보여 주는 달력입니다. 원하는 자리에 아래 한 줄을 넣고, 필요 없으면 지웁니다.

{% raw %}
```text
{% include post-calendar.html %}
```
{% endraw %}

**기술 아이콘**은 [skillicons.dev](https://skillicons.dev){: target="_blank" }의 그림입니다. 주소의 `i=` 뒤에 이름을 쉼표로 이어 적습니다.

```markdown
![TypeScript, React](https://skillicons.dev/icons?i=typescript,react)
```

글 관리에서는 아이콘을 목록에서 고릅니다.

## 공유 그림과 파비콘

**공유 그림**은 메신저에 블로그 주소를 보낼 때 나오는 그림입니다. 처음에는 블로그 제목과 이름, 직업, 한 줄 소개, 프로필 사진으로 저절로 만들어지고, 그 값을 고치면 그림도 바뀝니다. **파비콘**은 브라우저 탭과 검색 결과, 휴대폰 홈 화면에 나오는 작은 아이콘입니다.

글 관리의 **블로그 설정**에서 내 그림으로 바꿀 수 있습니다. 공유 그림은 가운데를 1200×630 크기로 자르고, 파비콘은 정사각형 그림 하나로 필요한 크기를 모두 만듭니다. 메신저와 검색 결과에서 보이는 모습도 바로 아래에 나옵니다.

글 관리를 연결하지 않았다면 그림을 `assets/img/blog/` 폴더에 넣고 [blog.config.json]({{site.repo}}/blob/main/blog.config.json){: target="_blank" }에 주소를 적습니다. 비워 두면(`""`) 처음 것을 씁니다.

```json
"images": {
  "icon": "/assets/img/blog/icon-1.png",
  "share": "/assets/img/blog/share-1.jpg"
},
```
{: file="blog.config.json" }

## 프로필 사진

내 그림의 파일 이름을 아래와 똑같이 바꾸고 [assets/img 폴더에 올리기]({{site.repo}}/upload/main/assets/img){: target="_blank" }를 엽니다. 그림을 끌어다 놓고 **Commit changes**를 누르면 원래 그림과 바뀝니다. 크기도 맞추는 것이 좋습니다.

| 파일 | 크기 | 쓰이는 곳 |
| :-- | :-- | :-- |
| `profile.png` | 400×400 | 첫 화면, 프로필 메뉴, 정보 화면, 공유 그림. 첫 화면과 메뉴에서는 원 모양이라 네 모서리가 잘립니다 |

바꿨는데 옛 그림이 보이면 브라우저나 메신저가 예전 것을 기억하고 있는 것입니다. 시간이 지나면 바뀝니다.
