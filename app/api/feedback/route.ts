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

    const saved = saveFeedback({ conceptSlug, rating, comment });
    logger.info({ module: "feedback", event: "created", id: saved.id, rating });
    return NextResponse.json(saved);
  } catch (err) {
    if (err instanceof AppError) {
      logger.warn({ module: "feedback", event: "rejected", code: err.code });
      return NextResponse.json({ error: err.code }, { status: err.status });
    }
    throw err;
  }
}
