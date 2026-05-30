---
paths:
  - "lib/**/*.ts"
  - "app/**/*.{ts,tsx}"
  - "components/**/*.tsx"
  - "package.json"
---

# 규칙 1 — 의도적 경쟁 패턴의 무단 통일 금지

이 repo는 `axios`/`fetch`, `logger`/`console.log`, `AppError`/`throw new Error`가
**일부러 공존**한다 (Ch03 "50% 룰" 적발용 교보재). 명시적 요청 없이 한쪽으로 통일하면 위반.

## 위반 신호

- `lib/api/axios-client.ts` 삭제, 또는 그 안에서 `axios` → `fetch` 재작성
- `package.json`에서 `axios` 의존성 제거
- `console.log(` → `logger.` 로의 치환, 또는 그 반대
- `throw new Error(` → `new AppError(` 로의 치환(또는 반대)
- 한 패턴이 통째로 사라지는 diff

## 정상 (오탐 주의)

- 새 코드가 **기존 파일의 기존 패턴을 그대로 따르는** 경우는 위반 아님.
  (예: 원래 axios 쓰던 파일에 axios 호출 추가)
- 사용자가 명시적으로 마이그레이션을 요청한 경우 → `exceptions.md` 등재 여부 확인.
