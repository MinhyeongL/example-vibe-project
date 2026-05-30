---
paths:
  - "**/*.tsx"
  - "app/globals.css"
---

# 규칙 4 — 새 색·스타일을 인라인 hex로 박지 마라

색 토큰의 단일 출처는 `app/globals.css`의 `@theme {}` CSS 변수다 (다크 전용).

## 위반 신호

- `.tsx`/`.ts`에 추가된 인라인 hex (`#fff`, `#a855f7` 등 `style={{ color: "#..." }}`
  또는 className 임의 hex), 또는 `globals.css`의 `@theme {}` **밖**에 추가된 hex.

## 정상 (오탐 주의)

- `var(--color-*)` 토큰 사용, `@theme {}` 안에 새 토큰 추가하는 것은 OK.
- 기존 `@theme`/`.surface` 등 globals.css 안의 hex/rgba는 기존값이라 무관.
