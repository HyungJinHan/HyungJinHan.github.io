---
title: "사진과 동영상 넣기"
description: "사진의 크기와 자리, 대표 이미지, 유튜브 영상"
date: 2026-12-22 10:00:00 +0900
author: Hyung-Jin Han
categories: [사용법, 글쓰기]
tags: [사진, 동영상, 문법]
published: false
image:
  path: /assets/img/posts/photos-and-videos/cover.gif
  alt: ""
---

## 글 관리에서 넣기

글 쓰는 칸 위의 **이미지** 버튼을 누르거나, 본문에 사진을 **끌어다 놓거나 붙여넣습니다**. 휴대폰에서는 글 쓰는 칸 아래의 사진 버튼을 누릅니다. 올리기 전에 너비, 자리, 그림자, 사진 아래에 넣을 글을 정합니다.

- PNG, JPG, WebP, GIF를 한 장에 10MB까지 올릴 수 있습니다.
- 너비가 1600px보다 크면 알맞게 줄이고, 촬영 위치 같은 정보는 지웁니다. GIF는 원본 그대로 올립니다.
- 사진은 글을 업로드할 때 함께 올라갑니다.
- **올린 사진에서 고르기**로 저장소에 있는 사진을 다시 쓸 수 있습니다.

## 파일로 넣기

[assets/img 폴더에 올리기]({{site.repo}}/upload/main/assets/img){: target="_blank" }를 열고 사진을 끌어다 놓은 뒤 **Commit changes**를 누릅니다. 글에는 그 주소를 적습니다. 사진이 많으면 `assets/img/posts/글-주소/`처럼 글마다 폴더를 나누는 것이 편합니다.

```markdown
![무엇이 보이는 사진인지](/assets/img/share.png)
_사진 아래에 보일 글_
```

![looks-like-code의 공유 그림](/assets/img/share.png)
_사진 아래에 보일 글_

대괄호 안의 설명은 사진을 볼 수 없는 사람과 검색 엔진이 읽습니다. 짧게라도 적는 것이 좋습니다.

파일로 넣은 사진은 줄이거나 정보를 지우지 않습니다. 휴대폰으로 찍은 사진은 위치 정보가 들어 있을 수 있으니 확인하고 올립니다.

### 크기와 자리

사진 뒤에 붙여 적습니다.

```markdown
![설명](/assets/img/profile.png){: width="30%"}
```

![사람 모양의 기본 프로필 그림](/assets/img/profile.png){: width="30%"}

| 적는 것 | 모양 |
| :-- | :-- |
| `{: width="70%"}` | 너비 정하기 |
| `{: .left width="40%"}` | 왼쪽에 두고 글을 옆으로 흘리기 |
| `{: .right width="40%"}` | 오른쪽에 두고 글을 옆으로 흘리기 |
| `{: .shadow}` | 그림자 |

### 밝은 화면과 어두운 화면에 다른 사진

```markdown
![설명](/assets/img/밝은.png){: .light}
![설명](/assets/img/어두운.png){: .dark}
```

## 대표 이미지

글 맨 위와, 주소를 메신저에 보낼 때 나옵니다. 글 관리에서는 **글 정보 → 대표 이미지**에서 고르고, 파일로 쓸 때는 머리말에 적습니다.

```yaml
image:
  path: /assets/img/posts/글-주소/cover.png
  alt: 무엇이 보이는 사진인지
```

적지 않으면 메신저에는 [블로그의 공유 그림]({{site.url}}/posts/profile-and-images/)이 나옵니다.

## 유튜브 영상

글 관리에서는 사진 창의 **유튜브** 탭에 영상 주소를 붙여넣습니다. 파일로 쓸 때는 영상 주소의 `v=` 뒤에 있는 글자를 적습니다.

{% raw %}
```text
{% include embed/youtube.html id='영상의-ID' %}
```
{% endraw %}

동영상 파일은 저장소에 올리지 않습니다. 유튜브에 올린 뒤 넣습니다.
