import { randomUUID } from "crypto";

export type FeedbackInput = {
  conceptSlug: string;
  rating: number;
  comment?: string;
};

export type StoredFeedback = FeedbackInput & {
  id: string;
  savedAt: string;
};

// 인메모리 저장소 — 서버 프로세스 RAM에 보관한다. 재시작 시 비워져도 OK (IDEAS.md #3).
const store: StoredFeedback[] = [];

// 입력은 route에서 이미 검증된 값만 들어온다고 가정한다(저장소는 검증 책임 없음).
export function saveFeedback(input: FeedbackInput): {
  id: string;
  savedAt: string;
} {
  const id = randomUUID();
  const savedAt = new Date().toISOString();
  store.push({ ...input, id, savedAt });
  return { id, savedAt };
}
