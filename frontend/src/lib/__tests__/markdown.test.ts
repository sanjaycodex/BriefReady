import { describe, expect, it } from "vitest";
import { exportToMarkdown } from "../export/markdown";

describe("exportToMarkdown", () => {
  it("matches snapshot for 'Build a modern website quickly.'", () => {
    const markdown = exportToMarkdown({
      title: "Website Request",
      originalText: "Build a modern website quickly.",
      findings: [
        {
          id: "deliverable-0",
          label: "confirmed",
          topic: "deliverable",
          quote: "website",
          start: 15,
          end: 22,
          reason: "Concrete deliverable explicitly named.",
        },
        {
          id: "design-style-0",
          label: "unclear",
          topic: "design style",
          quote: "modern",
          start: 8,
          end: 14,
          reason: "Subjective style adjective needs concrete references or colour/typography direction.",
        },
        {
          id: "deadline-0",
          label: "unclear",
          topic: "deadline",
          quote: "quickly",
          start: 23,
          end: 30,
          reason: "Urgency word does not give a concrete calendar deadline.",
        },
        {
          id: "pages-screens-0",
          label: "missing",
          topic: "pages/screens",
          quote: null,
          start: null,
          end: null,
          reason: "Not stated in the request.",
        },
      ],
      briefText: [
        "Deliverable: website",
        "Features: To be confirmed",
        "Pages: To be confirmed",
        "Platform: To be confirmed",
        "Style: To be confirmed",
        "Content owner: To be confirmed",
        "Deadline: To be confirmed",
        "Budget: To be confirmed",
        "Definition of done: To be confirmed",
        "Revisions: To be confirmed",
        "Constraints: To be confirmed",
      ].join("\n"),
      checklistText: [
        "[ ] Deliver website",
        "[ ] Core features (To be confirmed)",
        "[ ] Pages / screens list (To be confirmed)",
      ].join("\n"),
      questions: [
        {
          id: "q-pages-screens",
          topic: "pages/screens",
          prompt: "Which pages do you need, and what should each one do?",
          options: ["One page", "Two to five pages", "More than five pages", "Not decided"],
          status: "missing",
          priority: 1,
        },
      ],
    });

    expect(markdown).toMatchInlineSnapshot(`
      "# Website Request

      ## Original Request

      > Build a modern website quickly.

      ## Findings

      ### Confirmed (1)
      - **deliverable**: "website" (chars 15-22) — Concrete deliverable explicitly named.

      ### Unclear (2)
      - **design style**: "modern" (chars 8-14) — Subjective style adjective needs concrete references or colour/typography direction.
      - **deadline**: "quickly" (chars 23-30) — Urgency word does not give a concrete calendar deadline.

      ### Missing (1)
      - **pages/screens**: Not stated in the request.

      ## Draft Brief

      Deliverable: website
      Features: To be confirmed
      Pages: To be confirmed
      Platform: To be confirmed
      Style: To be confirmed
      Content owner: To be confirmed
      Deadline: To be confirmed
      Budget: To be confirmed
      Definition of done: To be confirmed
      Revisions: To be confirmed
      Constraints: To be confirmed

      ## Deliverables Checklist

      [ ] Deliver website
      [ ] Core features (To be confirmed)
      [ ] Pages / screens list (To be confirmed)

      ## Clarifying Questions

      1. **pages/screens**: Which pages do you need, and what should each one do?
         - Suggested options: One page / Two to five pages / More than five pages / Not decided
      "
    `);
  });
});
