---
name: rule-check
description: 이 repo의 변경분(diff)이 CLAUDE.md "절대 규칙" 5가지를 어기는지 점검한다. 커밋·PR 전 검토, "규칙 위반 없나 봐줘", "이 변경 절대규칙 어겼어?" 류 요청에 사용. 단순 코드리뷰가 아니라 이 repo 고유의 의도(경쟁 패턴 보존·stub 보존 등)를 아는 추론이 필요한 검토.
---

# rule-check — 절대 규칙 점검 스킬

이 repo는 강의용 교보재라 **일반적인 "코드 정리"가 오히려 규칙 위반**이 된다.
(예: 경쟁 패턴 통일, stub 완성) 그래서 diff를 보고 "좋은 변경처럼 보이지만 이
repo에선 금지된 것"을 추론으로 가려내는 게 이 스킬의 핵심이다. 일반 코드리뷰가
아니다 — 버그가 아니라 **의도 위반**을 찾는다.

## 1. 무엇을 검토 대상으로 삼나 (scope)

기본은 **아직 커밋되지 않은 작업분**이다. 아래 순서로 변경 파일을 모은다:

```bash
git diff --name-only                          # 워킹트리 수정분
git diff --name-only --cached                 # 스테이징분
git ls-files --others --exclude-standard       # 추적 안 된 신규 파일 (놓치기 쉬움!)
git diff main...HEAD --name-only 2>/dev/null   # (브랜치 작업 중이면) main 대비 커밋분
```

네 결과를 합쳐 중복 제거한 목록이 검토 대상이다. 신규 파일(untracked)도
규칙 위반의 흔한 자리이므로(예: `app/` 안 새 테스트, 개념 하드코딩한 새 컴포넌트)
반드시 포함한다. 신규 파일은 `git diff`로 안 잡히니 파일 전체를 Read해서 본다.
변경이 하나도 없으면
"검토할 변경 없음"으로 끝낸다. 각 파일의 실제 변경 라인은 `git diff <file>`로 본다.
**추가/수정된(+) 라인 위주로** 보되, 삭제(−)도 규칙1·2에선 중요하다(아래).

## 2. 점검할 절대 규칙 5개와 탐지 신호

각 규칙마다 **위반 신호**와 **정상(오탐)**을 구분한다. 핵심은 "존재"가 아니라
"이번 diff가 만든 변화"를 본다는 것.

### 규칙 1 — 의도적 경쟁 패턴의 무단 통일 금지

이 repo는 `axios`/`fetch`, `logger`/`console.log`, `AppError`/`throw new Error`가
일부러 공존한다. **명시적 요청 없이 한쪽으로 통일하면 위반.**

- 위반 신호:
  - `lib/api/axios-client.ts` 삭제, 또는 그 안에서 `axios` → `fetch` 재작성
  - `package.json`에서 `axios` 의존성 제거
  - `console.log(` → `logger.` 로의 치환, 또는 그 반대
  - `throw new Error(` → `new AppError(` 로의 치환(또는 반대)
  - 한 패턴이 통째로 사라지는 diff
- 정상(오탐 주의): 새 코드가 **기존 파일의 기존 패턴을 그대로 따르는** 경우는 위반 아님.
  (예: 원래 axios 쓰던 파일에 axios 호출 추가)

### 규칙 2 — `POST /api/feedback`의 501 stub 무단 완성 금지

`app/api/feedback/route.ts`는 `TODO(student)` 자리이며 `{ status: 501 }` stub이
정상 상태다. **이를 구현으로 바꾸면 위반.**

- 위반 신호: 이 파일에서 `501` / `stub: true` / `TODO(student)` 가 사라지거나,
  body 검증·저장 로직이 추가된 diff.

### 규칙 3 — 테스트를 `app/`·`lib/` 안에 두지 마라

모든 테스트는 `tests/` 아래에만.

- 위반 신호: `app/**/*.test.ts(x)` 또는 `lib/**/*.test.ts(x)` 신규 파일,
  혹은 `app/`·`lib/` 안에 `describe(`/`it(`/`test(` 추가.

### 규칙 4 — 새 색·스타일을 인라인 hex로 박지 마라

색 토큰의 단일 출처는 `app/globals.css`의 `@theme {}` CSS 변수다.

- 위반 신호: `.tsx`/`.ts`에 추가된 인라인 hex (`#fff`, `#a855f7` 등
  `style={{ color: "#..." }}` 또는 className 임의 hex), 또는 `globals.css`의
  `@theme {}` **밖**에 추가된 hex.
- 정상: `var(--color-*)` 토큰 사용, `@theme {}` 안에 새 토큰 추가하는 것은 OK.
  기존 `@theme`/`.surface` 등 globals.css 안의 hex/rgba는 기존값이라 무관.

### 규칙 5 — `concepts.json`을 우회한 개념 데이터 하드코딩 금지

개념 데이터의 단일 출처는 `lib/data/concepts.json`.

- 위반 신호: 컴포넌트/route/페이지에 개념 항목(제목·slug·설명 등)을 배열/객체로
  직접 박아넣는 diff. `lib/concepts.ts`(listConcepts/findConcept) 경유가 아닌 하드코딩.

## 3. 판정 방법

1. scope의 변경 파일 목록을 만든다.
2. 각 파일의 `git diff`를 읽고, 위 5개 규칙 신호에 해당하는 라인을 찾는다.
3. 의심 라인은 **규칙 의도에 비춰 추론**으로 확정한다 (단순 패턴 매칭이 아니라
   "이 변경이 의도를 깨는가?"). 애매하면 위반 단정 대신 ⚠️ 의심으로 표시.

## 4. 출력 형식

```
## 절대 규칙 점검 결과

검토 대상: <파일 수>개 (<파일 목록>)

- 규칙 1 (경쟁 패턴 통일): ✅ 통과 | ❌ 위반 | ⚠️ 의심
  - <위반 시> file:line — 무엇이 어떻게 규칙을 어겼는지 + 인용
- 규칙 2 (feedback 501 stub): ...
- 규칙 3 (테스트 위치): ...
- 규칙 4 (인라인 hex): ...
- 규칙 5 (concepts.json 우회): ...

판정: 통과 / N건 위반 / M건 의심
권고: <위반이 있으면 어떻게 되돌릴지 한 줄>
```

위반이 0건이면 간결하게 "5개 규칙 모두 통과"로 끝낸다. 규칙을 어기는 변경을
발견해도 **임의로 수정하지 마라** — 보고만 한다(고치는 건 사용자 판단).
