import { describe, expect, it } from "vitest";
import { analyze, validateRequestText } from "../analyze";
import { segmentSentences, segmentTokens } from "../segment";
import {
  InputValidationError,
  MAX_REQUEST_LENGTH,
  MIN_REQUEST_LENGTH,
  type Finding,
} from "../types";
import { verifyFindings } from "../verify";

const EXAMPLE_1 = "Build a modern website quickly.";
const EXAMPLE_2 = "Need a logo for my startup, something clean, by next week.";
const EXAMPLE_3 = "Make me an app like Zomato but simpler. Budget is low.";

function assertExactSliceInvariant(text: string): void {
  const result = analyze(text);
  expect(result.originalText).toBe(text);

  for (const finding of result.findings) {
    if (finding.label === "missing") {
      expect(finding.quote).toBeNull();
      expect(finding.start).toBeNull();
      expect(finding.end).toBeNull();
    } else {
      expect(finding.quote).not.toBeNull();
      expect(finding.start).not.toBeNull();
      expect(finding.end).not.toBeNull();
      expect(text.slice(finding.start!, finding.end!)).toBe(finding.quote);
    }
  }
}

describe("segmenter", () => {
  it("preserves exact zero-indexed sentence offsets into the original text", () => {
    const text = "  Build a modern website quickly.   Budget is $500!  ";
    const sentences = segmentSentences(text);

    expect(sentences).toHaveLength(2);
    expect(sentences[0]?.text).toBe("Build a modern website quickly.");
    expect(sentences[1]?.text).toBe("Budget is $500!");

    for (const s of sentences) {
      expect(text.slice(s.start, s.end)).toBe(s.text);
    }
  });

  it("preserves exact token offsets matching Example 1", () => {
    const tokens = segmentTokens(EXAMPLE_1);
    const byText = new Map(tokens.map((t) => [t.text, t]));

    expect(byText.get("modern")).toEqual({ text: "modern", start: 8, end: 14 });
    expect(byText.get("website")).toEqual({ text: "website", start: 15, end: 22 });
    expect(byText.get("quickly")).toEqual({ text: "quickly", start: 23, end: 30 });
  });
});

describe("verifyFindings", () => {
  it("removes tampered quotes instead of correcting them", () => {
    const findings: Finding[] = [
      {
        id: "ok-1",
        label: "confirmed",
        topic: "deliverable",
        quote: "website",
        start: 15,
        end: 22,
        reason: "Valid quote.",
      },
      {
        id: "bad-quote",
        label: "unclear",
        topic: "design style",
        quote: "minimal",
        start: 8,
        end: 14,
        reason: "Tampered quote text.",
      },
      {
        id: "bad-offset",
        label: "unclear",
        topic: "deadline",
        quote: "quickly",
        start: 24,
        end: 31,
        reason: "Tampered offsets.",
      },
      {
        id: "bad-missing",
        label: "missing",
        topic: "budget",
        quote: "low",
        start: 0,
        end: 3,
        reason: "Missing finding should not carry offsets.",
      },
      {
        id: "ok-missing",
        label: "missing",
        topic: "content owner",
        quote: null,
        start: null,
        end: null,
        reason: "Not stated in the request.",
      },
    ];

    const { verified, removedCount } = verifyFindings(EXAMPLE_1, findings);
    expect(removedCount).toBe(3);
    expect(verified.map((f) => f.id)).toEqual(["ok-1", "ok-missing"]);
  });
});

describe("input validation", () => {
  it("rejects empty, whitespace-only, too-short, and too-long requests", () => {
    expect(validateRequestText("").ok).toBe(false);
    expect(validateRequestText("          ").ok).toBe(false);
    expect(validateRequestText("a".repeat(MIN_REQUEST_LENGTH - 1)).ok).toBe(false);
    expect(validateRequestText("a".repeat(MAX_REQUEST_LENGTH + 1)).ok).toBe(false);

    expect(() => analyze("too short")).toThrow(InputValidationError);
  });

  it("accepts exact boundary lengths without mutating text", () => {
    const minValid = "Build a website"; // 15 chars
    expect(minValid.length).toBe(MIN_REQUEST_LENGTH);
    expect(validateRequestText(minValid).ok).toBe(true);

    const maxValid = `Build a website ${"a".repeat(MAX_REQUEST_LENGTH - 16)}`;
    expect(maxValid.length).toBe(MAX_REQUEST_LENGTH);
    expect(validateRequestText(maxValid).ok).toBe(true);
  });
});

describe("example 1: Build a modern website quickly.", () => {
  it("classifies confirmed, unclear, and missing topics with exact offsets", () => {
    const result = analyze(EXAMPLE_1);
    const byTopic = new Map(result.findings.map((f) => [f.topic, f]));

    expect(byTopic.get("deliverable")).toMatchObject({
      label: "confirmed",
      quote: "website",
      start: 15,
      end: 22,
    });
    expect(byTopic.get("design style")).toMatchObject({
      label: "unclear",
      quote: "modern",
      start: 8,
      end: 14,
    });
    expect(byTopic.get("deadline")).toMatchObject({
      label: "unclear",
      quote: "quickly",
      start: 23,
      end: 30,
    });

    for (const missingTopic of [
      "pages/screens",
      "main features",
      "content owner",
      "budget",
      "definition of done",
      "platform",
      "number of revisions",
      "technical constraints",
    ] as const) {
      expect(byTopic.get(missingTopic)).toMatchObject({
        label: "missing",
        quote: null,
        start: null,
        end: null,
      });
    }

    expect(result.questions[0]?.prompt).toBe(
      "Which pages do you need, and what should each one do?",
    );

    expect(result.brief).toContain("Deliverable: website");
    expect(result.brief).toContain("Pages: To be confirmed");
    expect(result.brief).toContain("Features: To be confirmed");
    expect(result.brief).toContain("Style: To be confirmed");
    expect(result.brief).toContain("Deadline: To be confirmed");
    expect(result.brief).not.toContain("modern");
    expect(result.brief).not.toContain("quickly");
  });
});

describe("example 2: logo request", () => {
  it("flags logo as confirmed and clean / next week as unclear", () => {
    const result = analyze(EXAMPLE_2);
    const byTopic = new Map(result.findings.map((f) => [f.topic, f]));

    expect(byTopic.get("deliverable")).toMatchObject({
      label: "confirmed",
      quote: "logo",
    });
    expect(byTopic.get("design style")).toMatchObject({
      label: "unclear",
      quote: "clean",
    });
    expect(byTopic.get("deadline")?.label).toBe("unclear");
    expect(byTopic.get("deadline")?.quote).toMatch(/next week/i);

    expect(result.brief).toContain("Deliverable: logo");
    expect(result.brief).toContain("Style: To be confirmed");
    expect(result.brief).toContain("Deadline: To be confirmed");
  });
});

describe("example 3: app like Zomato", () => {
  it("does not guess platform and flags vague brand reference and low budget", () => {
    const result = analyze(EXAMPLE_3);
    const byTopic = new Map(result.findings.map((f) => [f.topic, f]));

    expect(byTopic.get("deliverable")).toMatchObject({
      label: "confirmed",
      quote: "app",
    });
    expect(byTopic.get("platform")?.label).toBe("missing");
    expect(byTopic.get("budget")?.label).toBe("unclear");
    expect(byTopic.get("main features")?.label).toBe("unclear");
    expect(byTopic.get("design style")?.label).toBe("unclear");

    expect(result.brief).toContain("Deliverable: app");
    expect(result.brief).toContain("Platform: To be confirmed");
    expect(result.brief).toContain("Budget: To be confirmed");
    expect(result.brief).not.toContain("Zomato");
  });
});

describe("concrete inputs and slice invariant", () => {
  const corpus = [
    EXAMPLE_1,
    EXAMPLE_2,
    EXAMPLE_3,
    "   Need a 5 pages web app built with React, login, payment, and search. Budget is $2500. Deadline: January 15, 2027. I will provide content. 2 revisions allowed.   ",
    "Create an Android and iOS mobile app with chat and booking. Budget is Rs 50,000. I will send content later.",
    "Build a portfolio using https://example.com style guide, done when deployed to Vercel. Budget is flexible.",
  ];

  it("satisfies originalText.slice(start, end) === quote for every non-missing finding", () => {
    for (const sample of corpus) {
      assertExactSliceInvariant(sample);
    }
  });

  it("confirms explicit absolute dates, currencies, revisions, tech constraints, and multiple features", () => {
    const text =
      "Need a 5 pages web app built with React, login, payment, and search. Budget is $2500. Deadline: January 15, 2027. I will provide content. 2 revisions allowed.";
    const result = analyze(text);
    const byTopic = new Map(result.findings.map((f) => [f.topic, f]));

    expect(byTopic.get("pages/screens")?.label).toBe("confirmed");
    expect(byTopic.get("budget")?.label).toBe("confirmed");
    expect(byTopic.get("deadline")?.label).toBe("confirmed");
    expect(byTopic.get("content owner")?.label).toBe("confirmed");
    expect(byTopic.get("number of revisions")?.label).toBe("confirmed");
    expect(byTopic.get("technical constraints")?.label).toBe("confirmed");

    const featureQuotes = result.findings
      .filter((f) => f.topic === "main features" && f.label === "confirmed")
      .map((f) => f.quote?.toLowerCase());
    expect(featureQuotes).toContain("login");
    expect(featureQuotes).toContain("payment");
    expect(featureQuotes).toContain("search");
  });

  it("marks 'I will send content later' as unclear", () => {
    const result = analyze(
      "Create an Android and iOS mobile app. I will send content later.",
    );
    const contentFinding = result.findings.find(
      (f) => f.topic === "content owner",
    );
    expect(contentFinding?.label).toBe("unclear");
  });
});
