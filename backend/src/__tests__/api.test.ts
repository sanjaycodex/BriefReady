import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app";
import { analyze } from "../engine/analyze";
import { SaveBriefRequestSchema } from "../lib/schemas";
import type {
  BriefRecord,
  BriefRepository,
  BriefVersionRecord,
  FindingRecord,
  QuestionRecord,
} from "../lib/supabase";
import { generateShareToken } from "../lib/token";

function createInMemoryRepository(): BriefRepository {
  const store = new Map<
    string,
    {
      brief: BriefRecord;
      version: BriefVersionRecord;
      findings: FindingRecord[];
      questions: QuestionRecord[];
    }
  >();

  return {
    async createBrief(input) {
      const briefId = `brief-${store.size + 1}`;
      const versionId = `version-${store.size + 1}`;
      const now = new Date().toISOString();

      store.set(input.shareToken, {
        brief: {
          id: briefId,
          share_token: input.shareToken,
          title: input.title,
          original_text: input.originalText,
          created_at: now,
        },
        version: {
          id: versionId,
          brief_id: briefId,
          version_no: 1,
          brief_text: input.briefText,
          checklist_text: input.checklistText,
          readiness_state: null,
          created_at: now,
        },
        findings: input.findings.map((f, idx) => ({
          id: `finding-${idx}`,
          version_id: versionId,
          label: f.label,
          topic: f.topic,
          quote: f.quote,
          start_pos: f.startPos,
          end_pos: f.endPos,
          source: "rule",
          reason: f.reason,
        })),
        questions: input.questions.map((q, idx) => ({
          id: `question-${idx}`,
          version_id: versionId,
          text: q.text,
          priority: q.priority,
          options: q.options,
          status: q.status,
          answer_text: null,
        })),
      });

      return { shareToken: input.shareToken };
    },

    async getBriefByToken(token) {
      return store.get(token) ?? null;
    },

    async deleteBriefByToken(token) {
      return store.delete(token);
    },
  };
}

describe("share token format", () => {
  it("generates base64url tokens of 32 characters", () => {
    const token = generateShareToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{32}$/);
  });
});

describe("Zod schemas", () => {
  it("rejects briefText longer than 20000 characters", () => {
    const parsed = SaveBriefRequestSchema.safeParse({
      originalText: "Build a modern website quickly.",
      briefText: "a".repeat(20001),
      checklistText: "ok",
      questions: [],
    });
    expect(parsed.success).toBe(false);
  });
});

describe("GET /health", () => {
  it("returns 200 ok without database", async () => {
    const app = createApp({ repository: null });
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});

describe("POST /analyze", () => {
  const app = createApp({ repository: null });

  it("analyzes a valid request", async () => {
    const res = await request(app)
      .post("/analyze")
      .send({ text: "Build a modern website quickly." });

    expect(res.status).toBe(200);
    expect(res.body.originalText).toBe("Build a modern website quickly.");
    expect(Array.isArray(res.body.findings)).toBe(true);
    expect(res.body.brief).toContain("Deliverable: website");
  });

  it("rejects missing, too-short, and too-long requests with 400", async () => {
    const missing = await request(app).post("/analyze").send({});
    expect(missing.status).toBe(400);

    const short = await request(app).post("/analyze").send({ text: "short" });
    expect(short.status).toBe(400);

    const long = await request(app)
      .post("/analyze")
      .send({ text: "a".repeat(5001) });
    expect(long.status).toBe(400);
  });
});

describe("CORS protection", () => {
  it("rejects a disallowed origin", async () => {
    const app = createApp({ repository: null });
    const res = await request(app)
      .get("/health")
      .set("Origin", "https://evil.example.com");

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: "Origin not allowed." });
  });

  it("allows localhost:3000 in non-production", async () => {
    const app = createApp({ repository: null });
    const res = await request(app)
      .get("/health")
      .set("Origin", "http://localhost:3000");

    expect(res.status).toBe(200);
    expect(res.headers["access-control-allow-origin"]).toBe(
      "http://localhost:3000",
    );
  });
});

describe("/briefs when Supabase is not configured", () => {
  it("returns 503 for POST, GET, and DELETE /briefs", async () => {
    const app = createApp({ repository: null });
    const token = generateShareToken();

    const postRes = await request(app).post("/briefs").send({
      originalText: "Build a modern website quickly.",
      briefText: "Deliverable: website",
      checklistText: "[ ] Deliver website",
      questions: [],
    });
    expect(postRes.status).toBe(503);
    expect(postRes.body).toEqual({ error: "Saving is not configured" });

    const getRes = await request(app).get(`/briefs/${token}`);
    expect(getRes.status).toBe(503);
    expect(getRes.body).toEqual({ error: "Saving is not configured" });

    const delRes = await request(app).delete(`/briefs/${token}`);
    expect(delRes.status).toBe(503);
    expect(delRes.body).toEqual({ error: "Saving is not configured" });
  });
});

describe("/briefs save / get / delete with mocked repository", () => {
  it("saves with server-side analysis, retrieves, verifies, and deletes", async () => {
    const repo = createInMemoryRepository();
    const app = createApp({ repository: repo });
    const text = "Build a modern website quickly.";
    const analyzed = analyze(text);

    const saveRes = await request(app).post("/briefs").send({
      originalText: text,
      briefText: analyzed.brief,
      checklistText: analyzed.checklist,
      questions: analyzed.questions,
      title: "Demo website",
    });

    expect(saveRes.status).toBe(201);
    expect(saveRes.body.shareToken).toMatch(/^[A-Za-z0-9_-]{32}$/);

    const token = saveRes.body.shareToken as string;

    const getRes = await request(app).get(`/briefs/${token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.originalText).toBe(text);
    expect(getRes.body.title).toBe("Demo website");
    expect(getRes.body.version.versionNo).toBe(1);
    expect(getRes.body.version.briefText).toContain("Deliverable: website");

    for (const f of getRes.body.findings) {
      if (f.label !== "missing") {
        expect(text.slice(f.start, f.end)).toBe(f.quote);
      }
    }

    const delRes = await request(app).delete(`/briefs/${token}`);
    expect(delRes.status).toBe(204);

    const missingRes = await request(app).get(`/briefs/${token}`);
    expect(missingRes.status).toBe(404);
  });
});
