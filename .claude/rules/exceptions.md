---
# 현재 승인된 예외가 관할하는 경로에만 스코프(lazy 로드).
# 새 예외를 추가할 땐 그 예외가 관할하는 경로를 아래 paths에 함께 추가한다.
# (예: Ch03 axios→fetch 승인 시 "lib/api/**", "package.json" 추가)
paths:
  - "app/api/feedback/**"
---

# 승인된 일탈 (Authorized exceptions)

> 절대 규칙을 한시적으로 면제하는 항목. rule-check는 여기 등재된 변경을 위반으로 보지 않고
> `✅ 승인됨`으로 보고하며, 등재 근거를 한 줄 인용한다. 작업이 끝나면 해당 항목을 제거한다.
> rule-check 스킬은 frontmatter와 무관하게 이 파일을 항상 읽는다 (`paths`는 메인 세션
> 자동 로드 범위만 제어).

## feedback-stub (규칙2) — 승인됨

- 승인일: 2026-05-30 / 근거: IDEAS.md #3 실습 착수
- 허용 범위: `app/api/feedback/route.ts`의 501 stub을 구현으로 교체,
  `lib/feedback-store.ts` 신설, `tests/feedback.test.ts` 추가.
- 완료 후: 이 항목 제거.
