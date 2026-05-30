---
paths:
  - "components/**/*.tsx"
  - "app/**/*.{ts,tsx}"
  - "lib/concepts.ts"
  - "lib/data/concepts.json"
---

# 규칙 5 — `concepts.json`을 우회한 개념 데이터 하드코딩 금지

개념 데이터의 단일 출처는 `lib/data/concepts.json`이다.

## 위반 신호

- 컴포넌트/route/페이지에 개념 항목(제목·slug·설명 등)을 배열/객체로 직접 박아넣는 diff.
- `lib/concepts.ts`(`listConcepts`/`findConcept`) 경유가 아닌 하드코딩.

## 정상 (오탐 주의)

- `concepts.json`에 항목을 추가하고 `lib/concepts.ts` 경유로 읽는 것은 OK.
