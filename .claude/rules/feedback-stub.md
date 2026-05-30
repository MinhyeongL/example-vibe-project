---
paths:
  - "app/api/feedback/**"
---

# 규칙 2 — `POST /api/feedback` 구현 불변식 유지

> **상태: IDEA #3 완료됨 (2026-05-30).** 더 이상 501 stub이 아니라 구현이 정상 baseline이다.
> stub 보존 규칙은 종료됐고, 이제 이 규칙은 **구현된 동작의 불변식**을 지키는 용도다.

`app/api/feedback/route.ts`는 body 검증 → `saveFeedback` 저장 → `{ id, savedAt }`(200) /
검증 실패 시 `AppError`(`{ error: code }` + 4xx)를 반환하도록 구현돼 있다.

## 위반 신호

- body 검증(`conceptSlug` 존재·`rating` 1~5 정수·`comment` ≤200자)이 **삭제/약화**되는 diff.
- 검증 실패가 `AppError` 일관 응답이 아닌 형태(예: 그냥 200/throw)로 바뀌는 diff.
- `findConcept`/`AppError`/`logger`/`saveFeedback` 대신 **신규 경쟁 패턴**을 끌어들이는 diff
  (규칙 1과 연동 — axios/console/`throw new Error` 신규 도입 금지).

## 정상 (오탐 주의)

- 위 불변식을 지키는 선에서의 리팩터·테스트 추가·저장소 교체(메모리→`.feedback.json`)는 위반 아님.

## 참고 — 구현 형태 (#3 완료본의 기준 패턴)

`await req.json()`은 타입이 `any`라 그대로 쓰면 strict(`tsc --noEmit`)에서 위험하다.
아래처럼 `unknown`으로 받아 좁히고, 검증 실패는 `AppError`(`lib/errors.ts`)로 던져
한 곳에서 `{ error: code }` + status로 변환한다. 존재 검증은 `findConcept`(`lib/concepts.ts`),
로깅은 `logger`(`lib/logger.ts`)를 재사용한다. 저장은 메모리(`lib/feedback-store.ts`) 기준.

`await req.json()`은 타입이 `any`라 그대로 쓰면 strict(`tsc --noEmit`)에서 위험하다.
아래처럼 `unknown`으로 받아 좁히고, 검증 실패는 `AppError`(`lib/errors.ts`)로 던져
한 곳에서 `{ error: code }` + status로 변환한다. 존재 검증은 `findConcept`(`lib/concepts.ts`),
로깅은 `logger`(`lib/logger.ts`)를 재사용한다. 저장은 메모리(`lib/feedback-store.ts`) 기준.

```ts
import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors";
import { findConcept } from "@/lib/concepts";
import { logger } from "@/lib/logger";
import { saveFeedback } from "@/lib/feedback-store";

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json().catch(() => null);
    if (typeof body !== "object" || body === null) {
      throw new AppError("본문이 올바른 JSON이 아닙니다", {
        status: 400,
        code: "invalid_body",
      });
    }
    const { conceptSlug, rating, comment } = body as {
      conceptSlug?: unknown;
      rating?: unknown;
      comment?: unknown;
    };

    if (typeof conceptSlug !== "string" || !findConcept(conceptSlug)) {
      throw new AppError("존재하지 않는 conceptSlug", {
        status: 400,
        code: "invalid_concept",
      });
    }
    if (
      typeof rating !== "number" ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      throw new AppError("rating은 1~5 정수", {
        status: 400,
        code: "invalid_rating",
      });
    }
    if (
      comment !== undefined &&
      (typeof comment !== "string" || comment.length > 200)
    ) {
      throw new AppError("comment는 200자 이하 문자열", {
        status: 400,
        code: "invalid_comment",
      });
    }

    const saved = saveFeedback({ conceptSlug, rating, comment }); // { id, savedAt }
    logger.info({ module: "feedback", event: "created", id: saved.id, rating });
    return NextResponse.json(saved); // 200 + { id, savedAt }
  } catch (err) {
    if (err instanceof AppError) {
      logger.warn({ module: "feedback", event: "rejected", code: err.code });
      return NextResponse.json({ error: err.code }, { status: err.status });
    }
    throw err;
  }
}
```

> 위 import 중 `findConcept`/`AppError`/`logger`는 기존 모듈을 그대로 쓴다(신규 패턴 만들지 말 것).
> `comment`는 선택값 — 없으면 검증 통과. 저장은 파일(`.feedback.json`)로 바꿔도 되며,
> 그 경로는 `.gitignore`/`.prettierignore`에 이미 등재돼 안전하다.
