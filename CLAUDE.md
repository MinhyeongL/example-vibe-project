# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## 이 repo는 무엇인가

강의 **"실리콘밸리 엔지니어의 Claude Code"** Part 1 실습용 더미 프로젝트입니다.
Next.js 15(App Router) · React 19 · TypeScript · Tailwind v4 · Vitest 위에,
Claude Code 핵심 개념을 한국어로 시각화한 페이지와 학습자가 직접 완성할 미완성 기능이 담겨 있습니다.

- 실습 작업 후보 7개: `IDEAS.md` (Plan → Worktree → Verify 한 사이클용)
- 페이지/API/강의 매핑 개요: `README.md`

---

## 1. 절대 규칙 (요약 — 상세·예외는 `.claude/rules/` 참조)

1. 의도적 경쟁 패턴(axios/fetch, logger/console, AppError/Error) 무단 통일 금지 — `competing-patterns.md`
2. `POST /api/feedback` 501 stub 무단 완성 금지 — `feedback-stub.md`
3. 테스트는 `tests/` 아래에만 — `test-location.md`
4. 새 색은 인라인 hex 금지, `@theme` 토큰 사용 (다크 전용) — `style-tokens.md`
5. `concepts.json` 우회 데이터 하드코딩 금지 — `concepts-source.md`

> 각 규칙의 위반 신호·오탐·**현재 승인된 예외**는 `.claude/rules/`가 단일 출처다 (세션마다 통째로
> 로딩하지 않고 rule-check가 필요할 때 읽는다). 규칙을 한시 면제할 땐 `.claude/rules/exceptions.md`에 등재한다.

---

## 2. 명령어 치트시트

```bash
npm run dev          # 개발 서버 (http://localhost:3000)
npm run build        # 프로덕션 빌드
npm run start        # 프로덕션 서버
npm run lint         # ESLint (eslint-config-next)
npm run typecheck    # tsc --noEmit (strict)
npm run format       # prettier 적용

npm test                          # vitest 1회 실행 (전체)
npm run test:watch                # watch 모드
npm test tests/concepts.test.ts   # 단일 파일
npx vitest run -t "findConcept"   # 이름으로 단일 테스트
```

---

## 3. 아키텍처 한눈에

```
app/          # Next.js App Router — 페이지(agent-loop, memory-hierarchy, page.tsx) + API routes(api/)
components/   # 재사용 React 컴포넌트 (LiveConceptList, LoopDiagram, Card 등) — 표현 계층
lib/          # 도메인 계층 (데이터 접근·에러·로깅·HTTP 클라이언트)
  data/       # concepts.json — 개념 데이터의 단일 출처(static)
tests/        # 모든 테스트 (vitest)
```

**핵심 모듈 / 데이터 흐름** — 개념 데이터는 정적 JSON에서 클라이언트까지 한 방향으로 흐른다:

```
lib/data/concepts.json  →  lib/concepts.ts (listConcepts/findConcept)
  →  app/api/concepts/route.ts · app/api/concepts/[slug]/route.ts
  →  components/LiveConceptList.tsx (lib/api/fetch-client.ts 경유)
```

- `lib/errors.ts` — `AppError` (status+code 보유). API 에러 일관 응답의 기준.
- `lib/logger.ts` — 구조화 JSON 로거 (`logger.info/warn/error`).
- `concepts.json`에 항목 추가 시 목록 API와 홈 라이브 목록에 자동 반영 (IDEAS.md #4).

### 스택 특이사항

- **경로 별칭** `@/*` → repo 루트. `tsconfig.json`과 `vitest.config.ts` **양쪽**에 정의.
- **Tailwind v4**: `tailwind.config.*` 없음. 토큰은 `app/globals.css`의 `@theme {}` CSS 변수로 정의, 다크 전용.
- App Router 동적 route의 `params`는 **Promise** — `const { slug } = await params;` 필요.

---

## 4. 컨벤션

### 네이밍

- 파일/유틸: `kebab-case.ts` (예: `fetch-client.ts`)
- 컴포넌트: `PascalCase.tsx`
- 테스트: `<원본>.test.ts`, 위치는 `tests/` 아래

### 테스트

- `tests/`에만 둔다. 현재 `concepts.test.ts`, `errors.test.ts` 두 개가 패턴 예시.
- 환경은 jsdom (`vitest.config.ts`), `globals: true`라 `describe/it/expect` import 없이 사용 가능하나 기존 파일은 명시 import 스타일.

### 에러 처리 — ⚠️ 의도적 혼재 구역

- 기준 패턴은 `lib/errors.ts`의 `AppError`지만, 일부는 `throw new Error()`를 쓴다.
- 로깅도 `logger.info`(`api/concepts/route.ts`)와 raw `console.log`(`api/concepts/[slug]/route.ts`)가 공존.
- HTTP 호출도 `fetch`(`lib/api/fetch-client.ts`)와 `axios`(`lib/api/axios-client.ts`)가 공존.
- **이는 Ch03에서 `.agent-rules.md`로 한쪽을 DEPRECATED 처리하고 점진 마이그레이션할 자리다.** 무단 통일 금지(절대 규칙 1).

---

## 5. 진행 중 / TODO (IDEAS.md 발췌)

> 전체 7개 후보는 `IDEAS.md` 참고. 작업이 끝나면 이 항목을 제거할 것.

- [ ] **`POST /api/feedback` 완성** (IDEAS.md #3) — body 검증(`conceptSlug`·`rating` 1~5·`comment` ≤200자),
      메모리/파일 저장, 성공 시 `{ id, savedAt }`·실패 시 400 + `AppError` 일관 응답, 테스트 1개 추가.
- [ ] **axios → fetch 마이그레이션** (IDEAS.md #7) — `lib/api/axios-client.ts`를 fetch 기반으로 재작성하고
      `package.json`에서 `axios` 의존성 제거. 응답·에러 형식은 유지.
