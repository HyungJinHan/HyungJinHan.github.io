---
title: "도메인, 댓글, 광고 붙이기"
description: "내 도메인을 연결하고 댓글, 조회수, 광고, 검색 엔진을 켜는 방법"
date: 2026-12-23 11:40:00 +0900
author: Hyung-Jin Han
categories: [사용법, 시작하기]
tags: [도메인, 댓글, 광고, 설정]
published: false
image:
  path: /assets/img/posts/domain-and-features/cover.gif
  alt: ""
---

모두 필요한 것만 하면 됩니다. 아무것도 하지 않아도 블로그는 잘 돌아갑니다.

## 내 도메인 연결하기

산 도메인이 있을 때만 합니다. 없으면 GitHub가 준 무료 주소를 그대로 쓰면 됩니다.

### 1. 도메인 쪽에 적기

도메인을 산 곳의 **DNS 설정**을 엽니다. Cloudflare에서 관리한다면 도메인을 누르고 **DNS → Records**로 갑니다. 쓸 주소에 맞는 것 하나만 넣습니다.

**`blog.example.com`처럼 앞에 이름이 붙는 주소**는 한 줄을 넣습니다. 저장소 이름이 무엇이든 값은 `내아이디.github.io`입니다.

| 종류 | 이름 | 값 |
| :-- | :-- | :-- |
| CNAME | `blog` | `내아이디.github.io` |

**`example.com`처럼 앞에 아무것도 없는 주소**는 네 줄을 넣습니다.

| 종류 | 이름 | 값 |
| :-- | :-- | :-- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

Cloudflare라면 **Proxy status**는 **DNS only**(회색 구름)로 둡니다.

### 2. GitHub 쪽에 적기

1. 저장소의 **Settings → Pages → Custom domain**에 쓸 주소를 적고 **Save**를 누릅니다. 앞에 `https://`는 붙이지 않습니다.
2. **Actions → Build and Deploy → Run workflow**를 눌러 다시 배포합니다. 블로그가 새 주소를 읽습니다.
3. **Settings → Pages**의 **Enforce HTTPS**를 켭니다. 아직 눌리지 않으면 인증서를 만드는 중이니 나중에 켭니다. 켜지 않아도 블로그는 열리지만, 켜 두면 언제나 안전한 주소(`https`)로 열립니다.

확인되기까지 보통 몇 분, 길면 하루가 걸립니다. 그동안 경고가 나올 수 있습니다.

글 관리를 이미 연결했다면 Cloudflare 로그인 서버의 `BLOG`도 새 주소로 바꿉니다.

> 네 줄의 값은 바뀔 수 있으니 [GitHub 안내](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site){: target="_blank" }도 함께 봅니다.
{: .prompt-info }

## 선택 사항 켜기

글 관리의 **블로그 설정**에서 켜고 끕니다. 고친 것은 **변경 사항**에서 **적용하기**를 눌러야 블로그에 나옵니다.

### 댓글

[giscus](https://giscus.app/ko){: target="_blank" }를 씁니다. 댓글은 내 저장소의 GitHub Discussions에 쌓이고, 방문자는 GitHub 계정으로 씁니다.

1. 공개 저장소의 **Settings → General → Features**에서 **Discussions**를 켭니다.
2. [giscus 앱](https://github.com/apps/giscus){: target="_blank" }을 그 저장소에 설치합니다.
3. [giscus.app](https://giscus.app/ko){: target="_blank" }에 저장소를 적고 카테고리를 고르면 아래쪽에 코드가 나옵니다. 그 코드를 통째로 복사합니다.
4. **블로그 설정**에서 **댓글**을 켜고 붙여넣습니다. 필요한 값은 블로그가 골라냅니다.

글을 어떤 방식으로 잇는지, 언어와 색은 블로그가 알아서 정합니다. 내 컴퓨터에서 볼 때는 색이 다를 수 있고, 배포하면 맞춰집니다.

### 조회수

켜면 글마다 조회수가 나옵니다. [myhits](https://myhits.vercel.app){: target="_blank" }가 세며, 블로그 주소나 글 주소가 바뀌면 처음부터 다시 셉니다. 쓰던 블로그의 주소를 바꿨다면 `blog.config.json`의 `viewCounter` 아래에 `"viewCounterUrl": "https://예전-주소",`를 적습니다. 세던 숫자가 이어집니다.

### 광고

구글 애드센스의 승인을 받은 뒤 **구글 애드센스 번호**에 `ca-pub-`으로 시작하는 번호를 적습니다. `ads.txt`는 저절로 만들어집니다. 다만 `내아이디.github.io/blog`처럼 뒤에 이름이 붙는 주소에서는 애드센스가 이 파일을 찾지 못합니다. 광고가 나올 자리는 애드센스의 **자동 광고**가 정합니다. 글 관리 화면에는 광고가 나오지 않습니다.

번호 아래의 **광고 차단 안내**를 켜면, 광고를 막아 둔 방문자에게 이 블로그만 허용해 달라고 구석에서 한 번 부탁합니다. 글은 가리지 않고, 닫으면 일주일 동안 나오지 않습니다. 글 관리에 로그인한 브라우저에서는 나오지 않습니다. 회사 네트워크처럼 다른 까닭으로 광고가 막힌 방문자에게도 나올 수 있습니다.

### 파일로 켜기

글 관리를 연결하지 않았다면 [blog.config.json]({{site.repo}}/blob/main/blog.config.json){: target="_blank" }을 직접 고치고 커밋합니다. 아래는 모두 켠 모습입니다. 쓰지 않는 것은 처음 값(`null`, `false`, `""`) 그대로 둡니다.

```json
"features": {
  "comments": {
    "repo": "내아이디/내아이디.github.io",
    "repoId": "R_...",
    "category": "Announcements",
    "categoryId": "DIC_..."
  },
  "viewCounter": true,
  "adsenseClient": "ca-pub-0000000000000000",
  "adBlockNotice": true,
  "googleVerification": "확인 값"
},
```
{: file="blog.config.json" }

댓글의 네 값은 giscus 코드의 `data-repo`, `data-repo-id`, `data-category`, `data-category-id`입니다.

## 검색에 나오게 하기

사이트맵(`/sitemap.xml`)과 RSS(`/feed.xml`)는 저절로 만들어집니다. 검색 엔진에 블로그를 알려 주기만 하면 됩니다.

- **구글**: [Search Console](https://search.google.com/search-console){: target="_blank" }에 주소를 등록합니다. **HTML 태그**로 받은 줄을 **블로그 설정**의 **구글 검색 확인**에 그대로 붙여넣고 적용합니다. 확인되면 사이트맵 주소를 제출합니다.
- **네이버**: [서치어드바이저](https://searchadvisor.naver.com){: target="_blank" }에 등록하고, 받은 확인 파일을 [src/static 폴더에 올립니다]({{site.repo}}/upload/main/src/static){: target="_blank" }. 끌어다 놓고 **Commit changes**를 누르면 됩니다. 확인되면 사이트맵과 RSS 주소를 제출합니다.

등록한 뒤 검색에 나오기까지는 며칠에서 몇 주가 걸립니다.
