---
title: "looks-like-code, 처음이라면 이 글부터"
description: "한 번의 연동으로 글 관리는 편하게, 테마는 다양하게, 설정은 간단하게"
date: 2026-12-24 12:00:00 +0900
author: Hyung-Jin Han
categories: [사용법, 시작하기]
tags: [글 관리, 설정]
pin: true
published: false
image:
  path: /assets/img/posts/what-you-can-do/cover.gif
  alt: ""
---

looks-like-code는 코드처럼 보이지만 글을 쓰는 블로그입니다. 처음 오셨다면 이 글만 읽어도 무엇을 할 수 있는지 알 수 있습니다. 자세한 방법은 항목마다 연결된 글에 있습니다.

## 한 번 연동하면 쓸 수 있는 관리자 기능

GitHub와 처음에 한 번 연동하면 내 블로그에 관리자 화면인 **글 관리**가 열립니다. 블로그 주소 뒤에 `/admin/`을 붙여 들어가고, PC와 휴대폰에서 모두 쓸 수 있습니다.

![PC와 휴대폰에서 연 글 관리. 왼쪽에 글을 쓰면 오른쪽에 미리보기가 나온다](/assets/img/posts/what-you-can-do/admin-dark.png){: .dark }
![PC와 휴대폰에서 연 글 관리. 왼쪽에 글을 쓰면 오른쪽에 미리보기가 나온다](/assets/img/posts/what-you-can-do/admin-light.png){: .light }

아래 기능이 연동한 뒤에 쓸 수 있는 것입니다. 연동하지 않아도 할 수는 있지만 파일을 직접 고쳐야 합니다.

| 할 일 | 연동하기 전 | 연동한 뒤 |
| :-- | :-- | :-- |
| 글 쓰기 | 파일을 만들어 GitHub에 올림 | 미리보기를 보며 쓰고 버튼으로 올림 |
| 사진 넣기 | 폴더에 넣고 주소를 적음 | 본문에 끌어다 놓음 |
| 글 고치기, 지우기, 비공개 | 파일을 찾아서 고침 | 목록에서 골라서 바꿈 |
| 프로필과 소개 | `about.md`와 `blog.config.json`을 고침 | **정보** 화면에서 바꿈 |
| 제목, 댓글, 조회수, 광고 | `blog.config.json`을 고침 | **블로그 설정** 화면에서 바꿈 |
| 템플릿 업데이트 | 명령어로 받음 | 버튼으로 받음 |

테마, 검색, 터미널처럼 방문자가 쓰는 기능은 연동하지 않아도 모두 됩니다.

> 로그인하지 않고 [글 관리를 체험](https://template.hyungjinhan.com/admin/){: target="_blank" }해 볼 수 있습니다. 올려도 저장되지 않으니 마음껏 눌러 봐도 됩니다.
{: .prompt-tip }

연동에는 GitHub와 Cloudflare 계정이 필요하고, 둘 다 무료입니다. 순서는 아래 글에 하나씩 적어 두었습니다.

[글 관리 연결하기]({{site.url}}/posts/connecting-admin/) · [글 관리에서 글 쓰기]({{site.url}}/posts/writing-in-admin/)

## 새 기능을 버튼으로 받기

연동하면 쓸 수 있는 기능 가운데 하나입니다. 템플릿으로 만든 블로그는 보통 만든 날의 모습에 멈춰 있습니다. 나중에 템플릿에 새 기능이 생겨도, 쓰려면 바뀐 파일을 하나씩 찾아 옮겨야 합니다.

연동해 두면 새 버전이 나왔을 때 글 관리가 알려 줍니다. **업데이트**를 누르면 무엇이 바뀌는지 먼저 보여 주고, **업데이트하기**를 누르면 내 블로그에 들어옵니다.

![글 관리의 업데이트 화면. 새 버전에서 바뀌는 파일과 줄이 나온다](/assets/img/posts/what-you-can-do/update-dark.png){: .dark }
![글 관리의 업데이트 화면. 새 버전에서 바뀌는 파일과 줄이 나온다](/assets/img/posts/what-you-can-do/update-light.png){: .light }

- **내 것은 그대로**: 글, 사진, 프로필, 블로그 설정은 건드리지 않습니다.
- **직접 고친 코드도 합칩니다**: 같은 줄을 둘 다 고쳤을 때만 어느 쪽을 쓸지 묻습니다.
- **마음에 안 들면 되돌리기**: 업데이트하기 전으로 돌아갑니다. 그 뒤에 쓴 글은 남습니다.

[새 버전으로 바꾸기]({{site.url}}/posts/updating/)

## 코드 편집기를 닮은 화면

색 테마 네 가지에 밝은 화면과 어두운 화면이 있고, 방문자가 톱니에서 직접 고릅니다.

![One, GitHub, Dracula, Catppuccin 테마로 본 첫 화면](/assets/img/posts/what-you-can-do/themes.png)

- 글 탐색기, 탭, 검색, 목차. 휴대폰에서는 아래쪽 메뉴
- 명령을 칠 수 있는 터미널과 작은 게임 두 가지
- 한국어, 영어, 일본어 메뉴. 글도 번역 파일을 두면 함께 바뀜

[화면 둘러보기]({{site.url}}/posts/around-the-screen/)

## 글에 넣을 수 있는 것

- 색을 입힌 코드, 수식, Mermaid 그래프
- 사진의 크기와 자리, 유튜브 영상
- 표, 안내 상자, 할 일 목록

[글 쓰기]({{site.url}}/posts/writing-posts/) · [사진과 동영상]({{site.url}}/posts/photos-and-videos/) · [코드, 수식, 그래프]({{site.url}}/posts/code-math-diagram/)

## 켜고 끄는 기능

처음에는 모두 꺼져 있고, 필요한 것만 켭니다.

- 댓글, 조회수
- 구글 애드센스 광고, 광고 차단 안내

내 도메인을 연결할 수 있고, 사이트맵과 RSS는 저절로 만들어집니다.

[도메인, 댓글, 광고 붙이기]({{site.url}}/posts/domain-and-features/)

---

**P.S. 개발자의 추천**

조금 귀찮으시더라도 관리자 기능은 꼭 연동해 보시길 추천합니다. 처음 한 번은 계정을 만들고 값을 옮겨 적어야 해서 번거롭습니다. 그래도 한 번만 해 두면 글쓰기부터 설정, 업데이트까지 모두 화면에서 할 수 있고, 그때부터 이 블로그를 온전히 쓰실 수 있습니다. 여유가 있을 때 [글 관리 연결하기]({{site.url}}/posts/connecting-admin/)를 천천히 따라 해 보세요.
