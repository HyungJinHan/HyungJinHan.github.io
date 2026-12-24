---
title: "글 관리 연결하기"
description: "브라우저에서 글을 쓰고 올릴 수 있게 로그인 서버와 GitHub 앱을 만드는 순서"
date: 2026-12-23 11:30:00 +0900
author: Hyung-Jin Han
categories: [사용법, 시작하기]
tags: [글 관리, 설정]
published: false
image:
  path: /assets/img/posts/connecting-admin/cover.gif
  alt: ""
---

글 관리(`/admin/`)를 연결하면 브라우저와 휴대폰에서 글을 쓰고 올릴 수 있습니다. 연결하지 않아도 블로그는 그대로 쓸 수 있습니다. 연결하면 무엇이 편해지는지는 [처음이라면 이 글부터]({{site.url}}/posts/what-you-can-do/)에 정리했습니다.

## 시작하기 전에

두 가지가 필요합니다.

- **GitHub 계정과 [Cloudflare](https://dash.cloudflare.com){: target="_blank" } 계정**. 둘 다 무료입니다.
- **인터넷에서 열리는 내 블로그**. 아직 없다면 [내 블로그로 바꾸기]({{site.url}}/posts/getting-started/)를 먼저 합니다.

> 내 도메인을 쓸 생각이면 [도메인부터 연결]({{site.url}}/posts/domain-and-features/)합니다. 아래에서 블로그 주소를 두 번 적는데, 나중에 주소를 바꾸면 다시 적어야 합니다.
{: .prompt-info }

따라 하면서 복사할 값이 몇 개 생깁니다. 점선 칸에 붙여 넣으면 화면 아래쪽의 **메모**에 모이고, 필요할 때 거기서 다시 복사합니다. 먼저 내 블로그 주소가 맞는지 확인합니다.

<div data-memo="blog"></div>

## 1. 로그인 서버 만들기

로그인을 확인해 주는 작은 서버입니다. Cloudflare에 만듭니다.

1. [Cloudflare](https://dash.cloudflare.com){: target="_blank" }의 **Workers & Pages**에서 **Create application**을 누르고 **Hello World**로 시작합니다.
2. 이름을 `blog-login`처럼 짓고 **Deploy**를 누릅니다.
3. `https://blog-login.내계정.workers.dev` 같은 주소가 생깁니다. 복사해서 아래 칸에 붙여 넣습니다.
   <div data-memo="server" data-step="1" data-example="https://blog-login.내계정.workers.dev"></div>
4. **Edit code**를 누르고, 들어 있던 코드를 모두 지웁니다.
5. [worker.js]({{site.repo}}/blob/main/login-worker/worker.js){: target="_blank" }를 열고 코드 오른쪽 위의 복사 버튼을 누릅니다.
6. Cloudflare로 돌아와 붙여 넣고 **Deploy**를 누릅니다.

## 2. GitHub 앱 만들기

글 관리가 내 블로그 저장소에 글을 올릴 수 있게 허락하는 앱입니다. [GitHub 앱 만들기](https://github.com/settings/apps/new){: target="_blank" }를 열고 아래 칸만 채웁니다. 나머지는 그대로 둡니다.

| 칸 | 넣을 값 |
| :-- | :-- |
| GitHub App name | 마음대로 짓습니다. 다른 사람이 쓰는 이름은 쓸 수 없습니다 |
| Homepage URL | 메모의 블로그 주소 |
| Redirect URI | 아래 상자의 주소 |
| Webhook의 Active | 체크를 끕니다 |
| Repository permissions의 Contents | **Read and write** |
| Repository permissions의 Actions | **Read-only** |
| Where can this GitHub App be installed? | **Only on this account** |

Redirect URI에는 이것을 복사해 넣습니다. 로그인 서버 주소 뒤에 `/callback`을 붙인 것입니다. 칸이 보이지 않으면 **Add redirect URI**를 누릅니다.

```text
https://blog-login.내계정.workers.dev/callback
```

**Create GitHub App**을 누르면 앱의 설정 화면이 나옵니다. 왼쪽 메뉴에서 두 가지를 합니다.

1. **Install App**: 내 계정 옆의 **Install**을 누르고, **Only select repositories**에서 블로그 저장소만 고릅니다.
2. **Credentials**: **Client ID**를 복사해 아래 칸에 붙여 넣습니다. `Iv`로 시작하는 값입니다. 숫자만 있는 App ID가 아닙니다.
   <div data-memo="clientId" data-step="2" data-example="2단계의 Client ID"></div>

이 화면은 닫지 말고 그대로 둡니다. 닫았다면 [내 GitHub 앱](https://github.com/settings/apps){: target="_blank" }에서 **Edit**를 누릅니다.

## 3. 서버에 값 넣기

Cloudflare에서 1단계의 서버를 열고 **Settings → Variables and Secrets**에 네 가지를 넣습니다.

| 이름 | 종류 | 값 |
| :-- | :-- | :-- |
| `BLOG` | Text | 메모의 블로그 주소. 끝에 `/`를 붙이지 않습니다 |
| `CLIENT_ID` | Text | 메모의 Client ID |
| `OWNER_ID` | Text | 내 GitHub 번호 |
| `GITHUB_CLIENT_SECRET` | **Secret** | 비밀 값(Client secret) |

**내 GitHub 번호**는 GitHub가 계정마다 붙인 숫자입니다. GitHub 화면에는 나오지 않고, 아래 주소를 열면 `"id"` 옆에 나옵니다. 주소에 `내아이디`라고 되어 있으면 내 GitHub 아이디로 바꿔서 엽니다. `"login"`이 내 아이디인지도 확인합니다.

```text
https://api.github.com/users/내아이디
```

<div data-memo="number" data-step="3" data-account="내아이디"></div>

이 번호의 계정만 글 관리에 들어올 수 있습니다.

**비밀 값**은 GitHub 앱의 **Credentials → Client secret**에서 **Generate a new client secret**을 누르면 나옵니다. 한 번만 보이니 바로 복사해 Cloudflare에 붙여 넣습니다.

네 가지를 다 넣었으면 **Deploy**를 누르고 메모의 로그인 서버 주소를 브라우저로 엽니다.

| 나오는 것 | 뜻 |
| :-- | :-- |
| `"ready": true` | 다 됐습니다. 4단계로 갑니다 |
| `"ready": false` | 네 가지 가운데 빠졌거나 이름이 틀린 것이 있습니다 |
| `Hello World` | 1단계의 코드 붙여 넣기가 안 됐습니다 |

> 비밀 값은 저장소의 파일, 이슈, 채팅 어디에도 적지 않습니다. 실수로 남겼다면 **Credentials**에서 그 값을 지우고 새로 만듭니다.
{: .prompt-danger }

## 4. 블로그에 적기

[blog.config.json]({{site.repo}}/blob/main/blog.config.json){: target="_blank" }을 열고 오른쪽 위의 연필 버튼을 누릅니다. `admin`을 찾아 따옴표 안에 로그인 서버 주소와 Client ID를 적습니다. 둘 다 공개해도 되는 값입니다.

```json
"admin": {
  "loginServer": "https://blog-login.내계정.workers.dev",
  "clientId": "2단계의 Client ID"
},
```
{: file="blog.config.json" }

**Commit changes**를 누르면 저장되고 블로그가 새로 만들어집니다. [진행 상황]({{site.repo}}/actions){: target="_blank" }이 초록색이 되면 끝난 것입니다.

내 블로그 주소 뒤에 `/admin/`을 붙여 열고 **GitHub로 로그인**을 누릅니다. 글 목록이 나오면 성공입니다.

> 연결하기 전에 써 보고 싶으면 [설명 사이트의 글 관리 체험](https://template.hyungjinhan.com/admin/){: target="_blank" }을 엽니다. 내 글로 써 보려면 내 컴퓨터에서 `npm run dev`를 실행하고 `http://localhost:4871/admin/`을 엽니다.
{: .prompt-tip }

## 잘 안 될 때

| 보이는 것 | 확인할 곳 |
| :-- | :-- |
| GitHub 화면에 `redirect_uri` 오류 | GitHub 앱의 Redirect URI가 서버 주소 + `/callback`인지 |
| 로그인하면 다시 로그인 화면으로 돌아옴 | `CLIENT_ID`와 `GITHUB_CLIENT_SECRET` |
| 이 계정으로는 들어갈 수 없습니다 | `OWNER_ID`가 로그인한 계정의 번호인지 |
| **블로그 주인인지 확인**에서 실패 | `BLOG`가 지금 연 블로그 주소와 같은지, 서버의 `ready`가 `true`인지 |
| **글 목록 불러오기**에서 실패 | GitHub 앱을 블로그 저장소에 설치했는지 |
| GitHub가 저장을 거절했습니다 | 앱의 Contents 권한, `main`에 바로 커밋하지 못하게 막아 두었는지 |

앱의 권한을 나중에 바꾸면 GitHub가 한 번 더 승인하라고 합니다. **Install App → 톱니바퀴**에서 승인해야 바뀐 권한이 적용됩니다.

## 나중에 바뀌는 것

- **블로그 주소를 바꿨을 때**: Cloudflare의 `BLOG`도 새 주소로 바꿉니다.
- **새 버전으로 업데이트할 때**: 배포 설정 파일이 바뀌는 버전에서만 앱에 **Workflows** 권한이 더 필요합니다. 그때 글 관리가 알려 줍니다.
- **그만 쓰고 싶을 때**: `blog.config.json`의 `loginServer`와 `clientId`를 비우고, GitHub 앱과 Cloudflare 서버를 지웁니다. 블로그와 글은 그대로입니다.
