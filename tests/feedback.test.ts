import { describe, it, expect } from "vitest";
import { POST } from "@/app/api/feedback/route";

function postRequest(body: unknown): Request {
  return new Request("http://localhost/api/feedback", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

describe("POST /api/feedback", () => {
  it("유효한 body면 200 + { id, savedAt }를 반환한다", async () => {
    const res = await POST(
      postRequest({ conceptSlug: "agent-loop", rating: 5, comment: "좋아요" }),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(typeof json.id).toBe("string");
    expect(typeof json.savedAt).toBe("string");
  });

  it("rating이 범위를 벗어나면 400 + invalid_rating", async () => {
    const res = await POST(
      postRequest({ conceptSlug: "agent-loop", rating: 6 }),
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("invalid_rating");
  });

  it("존재하지 않는 conceptSlug면 400 + invalid_concept", async () => {
    const res = await POST(postRequest({ conceptSlug: "nope", rating: 3 }));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("invalid_concept");
  });

  it("comment가 200자를 넘으면 400 + invalid_comment", async () => {
    const res = await POST(
      postRequest({
        conceptSlug: "agent-loop",
        rating: 4,
        comment: "x".repeat(201),
      }),
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("invalid_comment");
  });

  it("comment가 정확히 200자면 통과한다(경계)", async () => {
    const res = await POST(
      postRequest({
        conceptSlug: "agent-loop",
        rating: 4,
        comment: "x".repeat(200),
      }),
    );
    expect(res.status).toBe(200);
  });

  it("본문이 올바른 JSON이 아니면 400 + invalid_body (500 아님)", async () => {
    const res = await POST(
      new Request("http://localhost/api/feedback", {
        method: "POST",
        body: "{not valid json",
      }),
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("invalid_body");
  });
});
