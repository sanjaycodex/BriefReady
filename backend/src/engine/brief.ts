import type { Finding, Topic } from "./types";

export const UNRESOLVED_TEXT = "To be confirmed";

const BRIEF_FIELDS: Array<{ topic: Topic; label: string }> = [
  { topic: "deliverable", label: "Deliverable" },
  { topic: "main features", label: "Features" },
  { topic: "pages/screens", label: "Pages" },
  { topic: "platform", label: "Platform" },
  { topic: "design style", label: "Style" },
  { topic: "content owner", label: "Content owner" },
  { topic: "deadline", label: "Deadline" },
  { topic: "budget", label: "Budget" },
  { topic: "definition of done", label: "Definition of done" },
  { topic: "number of revisions", label: "Revisions" },
  { topic: "technical constraints", label: "Constraints" },
];

function getConfirmedQuotes(findings: Finding[], topic: Topic): string[] {
  const seen = new Set<string>();
  const quotes: string[] = [];

  for (const finding of findings) {
    if (finding.topic !== topic || finding.label !== "confirmed" || !finding.quote) {
      continue;
    }
    const key = finding.quote.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      quotes.push(finding.quote);
    }
  }

  return quotes;
}

/**
 * Generates a plain-text draft brief using ONLY Confirmed findings.
 * Every unresolved field reads exactly "To be confirmed".
 */
export function buildBrief(findings: Finding[]): string {
  return BRIEF_FIELDS.map(({ topic, label }) => {
    const confirmed = getConfirmedQuotes(findings, topic);
    const value = confirmed.length > 0 ? confirmed.join(", ") : UNRESOLVED_TEXT;
    return `${label}: ${value}`;
  }).join("\n");
}

/**
 * Generates a checkbox deliverables checklist using ONLY Confirmed findings.
 * Unresolved items are explicitly marked "To be confirmed".
 */
export function buildChecklist(findings: Finding[]): string {
  const lines: string[] = [];

  const deliverable = getConfirmedQuotes(findings, "deliverable");
  lines.push(
    deliverable.length > 0
      ? `[ ] Deliver ${deliverable.join(", ")}`
      : `[ ] Final deliverable (${UNRESOLVED_TEXT})`,
  );

  const features = getConfirmedQuotes(findings, "main features");
  if (features.length > 0) {
    for (const feature of features) {
      lines.push(`[ ] Implement feature: ${feature}`);
    }
  } else {
    lines.push(`[ ] Core features (${UNRESOLVED_TEXT})`);
  }

  const pages = getConfirmedQuotes(findings, "pages/screens");
  lines.push(
    pages.length > 0
      ? `[ ] Build scope: ${pages.join(", ")}`
      : `[ ] Pages / screens list (${UNRESOLVED_TEXT})`,
  );

  const platform = getConfirmedQuotes(findings, "platform");
  lines.push(
    platform.length > 0
      ? `[ ] Target platform: ${platform.join(", ")}`
      : `[ ] Target platform (${UNRESOLVED_TEXT})`,
  );

  const style = getConfirmedQuotes(findings, "design style");
  lines.push(
    style.length > 0
      ? `[ ] Apply design direction: ${style.join(", ")}`
      : `[ ] Design style & references (${UNRESOLVED_TEXT})`,
  );

  const contentOwner = getConfirmedQuotes(findings, "content owner");
  lines.push(
    contentOwner.length > 0
      ? `[ ] Content responsibility: ${contentOwner.join(", ")}`
      : `[ ] Content & assets owner (${UNRESOLVED_TEXT})`,
  );

  const deadline = getConfirmedQuotes(findings, "deadline");
  lines.push(
    deadline.length > 0
      ? `[ ] Delivery deadline: ${deadline.join(", ")}`
      : `[ ] Delivery date (${UNRESOLVED_TEXT})`,
  );

  const budget = getConfirmedQuotes(findings, "budget");
  lines.push(
    budget.length > 0
      ? `[ ] Budget agreement: ${budget.join(", ")}`
      : `[ ] Budget confirmation (${UNRESOLVED_TEXT})`,
  );

  const done = getConfirmedQuotes(findings, "definition of done");
  lines.push(
    done.length > 0
      ? `[ ] Acceptance criteria: ${done.join(", ")}`
      : `[ ] Definition of done (${UNRESOLVED_TEXT})`,
  );

  const revisions = getConfirmedQuotes(findings, "number of revisions");
  lines.push(
    revisions.length > 0
      ? `[ ] Revision allowance: ${revisions.join(", ")}`
      : `[ ] Number of revisions (${UNRESOLVED_TEXT})`,
  );

  const constraints = getConfirmedQuotes(findings, "technical constraints");
  lines.push(
    constraints.length > 0
      ? `[ ] Technical constraints: ${constraints.join(", ")}`
      : `[ ] Technical constraints (${UNRESOLVED_TEXT})`,
  );

  return lines.join("\n");
}
