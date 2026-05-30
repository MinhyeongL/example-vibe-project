---
paths:
  - "**/*.test.{ts,tsx}"
  - "tests/**"
---

# 규칙 3 — 테스트를 `app/`·`lib/` 안에 두지 마라

모든 테스트는 `tests/` 아래에만 작성한다.

## 위반 신호

- `app/**/*.test.ts(x)` 또는 `lib/**/*.test.ts(x)` 신규 파일,
  혹은 `app/`·`lib/` 안에 `describe(`/`it(`/`test(` 추가.

## 정상 (오탐 주의)

- `tests/` 아래의 `<원본>.test.ts` 는 정상.

> 이 규칙은 `.claude/hooks/guard-test-location.sh` (PreToolUse 훅)로 **결정적으로 강제**된다 —
> `app/`·`lib/` 아래 `*.test.ts(x)` Write/Edit는 차단된다.
